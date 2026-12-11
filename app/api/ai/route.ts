import { NextResponse } from "next/server";
import {
  COOLBRAIN_MODEL,
  GroqProviderError,
  groqErrorResponse,
  openGroqTextStream,
  readGroqText,
  transcribeGroqAudio,
  type GroqInputStep,
} from "@/lib/ai/groq";
import { getCoolBrainSession } from "@/lib/ai/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";
import {
  consumeCoolBrainRateLimit,
  getCoolBrainActor,
} from "@/lib/security/coolbrain-rate-limit";
import {
  decodedBase64Size,
  coolBrainRequestSchema,
  type CoolBrainHistoryMessage,
} from "@/lib/validations/coolbrain";
import {
  isSameOriginRequest,
  readBoundedJson,
} from "@/lib/security/request-origin";

export const runtime = "nodejs";

const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const MAX_IMAGE_BYTES = 1_500_000;
const MAX_AUDIO_BYTES = 4 * 1024 * 1024;
const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_CHARACTERS = 18_000;
const PROVIDER_TIMEOUT_MS = 90_000;

type StoredMessage = {
  role: "user" | "assistant";
  content: string;
};

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function providerErrorResponse(status?: number) {
  const result = groqErrorResponse(status);
  const response = jsonError(result.message, result.status);
  if (result.status === 429) response.headers.set("Retry-After", "60");
  return response;
}

function historyWithinLimit(messages: CoolBrainHistoryMessage[]) {
  return (
    messages.length <= MAX_HISTORY_MESSAGES &&
    messages.reduce((total, message) => total + message.content.length, 0) <=
      MAX_HISTORY_CHARACTERS
  );
}

function fitStoredHistory(messages: StoredMessage[]) {
  const selected: StoredMessage[] = [];
  let remainingCharacters = MAX_HISTORY_CHARACTERS;

  for (const message of messages.slice(-MAX_HISTORY_MESSAGES).reverse()) {
    if (remainingCharacters <= 0) break;
    const content =
      message.content.length > remainingCharacters
        ? message.content.slice(-remainingCharacters)
        : message.content;
    selected.push({ role: message.role, content });
    remainingCharacters -= content.length;
  }

  return selected.reverse();
}

function toGroqContents(
  history: StoredMessage[],
  content: string,
  image?: { mimeType: string; data: string },
): GroqInputStep[] {
  const previous: GroqInputStep[] = history.map((message) => ({
    type: message.role === "assistant" ? "model_output" : "user_input",
    content: [{ type: "text", text: message.content }],
  }));

  return [
    ...previous,
    {
      type: "user_input" as const,
      content: [
        { type: "text" as const, text: content },
        ...(image
          ? [
              {
                type: "image_url" as const,
                image_url: {
                  url: `data:${image.mimeType};base64,${image.data}`,
                },
              },
            ]
          : []),
      ],
    },
  ];
}

async function consumeRateLimit(userId: string | null, request: Request) {
  return consumeCoolBrainRateLimit(getCoolBrainActor(userId, request));
}

async function transcribeAudio(
  audio: { mimeType: string; data: string },
  language: string,
) {
  return transcribeGroqAudio(audio, language);
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonError("This request could not be verified.", 403);
  }

  if (!process.env.GROQ_API_KEY) {
    return jsonError("CoolBrain services are not configured.", 503);
  }

  const parsedBody = await readBoundedJson(request, MAX_REQUEST_BYTES);
  if (!parsedBody.ok) {
    return jsonError(
      parsedBody.reason === "too_large"
        ? "The attachment is too large. Please choose a smaller file."
        : "A valid CoolBrain request is required.",
      parsedBody.reason === "too_large" ? 413 : 400,
    );
  }

  const parsedRequest = coolBrainRequestSchema.safeParse(parsedBody.value);
  if (!parsedRequest.success) {
    return jsonError("The message or attachment is invalid.", 400);
  }

  const hasSessionConfig =
    hasSupabasePublicConfig() &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const { supabase, user } = hasSessionConfig
    ? await getCoolBrainSession()
    : { supabase: null, user: null };
  let allowed = true;
  if (hasSessionConfig) {
    try {
      allowed = await consumeRateLimit(user?.id ?? null, request);
    } catch {
      return jsonError("CoolBrain rate limiting is temporarily unavailable.", 503);
    }
    if (!allowed) {
      const response = jsonError(
        "You have reached the CoolBrain request limit. Please wait and try again.",
        429,
      );
      response.headers.set("Retry-After", "60");
      return response;
    }
  }

  const operation = parsedRequest.data;
  if (operation.operation === "transcribe") {
    if (decodedBase64Size(operation.audio.data) > MAX_AUDIO_BYTES) {
      return jsonError("The recording is too large. Record a shorter clip.", 413);
    }

    try {
      const transcript = await transcribeAudio(
        operation.audio,
        operation.language,
      );
      return NextResponse.json({ transcript });
    } catch (error) {
      if (error instanceof GroqProviderError) {
        if (error.status === undefined) {
          console.error("CoolBrain transcription provider request failed.");
          return providerErrorResponse();
        }
        console.error("CoolBrain transcription failed", {
          status: error.status,
        });
        return providerErrorResponse(error.status);
      }
      console.error("CoolBrain transcription failed.");
      return jsonError(
        "CoolBrain could not transcribe this recording. Please try again.",
        502,
      );
    }
  }

  if (operation.image && decodedBase64Size(operation.image.data) > MAX_IMAGE_BYTES) {
    return jsonError("The compressed image is too large.", 413);
  }
  if (!historyWithinLimit(operation.history)) {
    return jsonError(
      "This conversation is too long to continue. Please start a new chat.",
      400,
    );
  }
  if (operation.conversationId && !user) {
    return jsonError("Sign in again to continue this saved conversation.", 401);
  }

  let conversationId: string | null = null;
  let history: StoredMessage[] = [];
  const storedContent = operation.image
    ? `${operation.content}\n\n[Image attached; image data is not retained.]`
    : operation.content;

  if (user && supabase) {
    if (operation.conversationId) {
      const { data: conversation, error: conversationError } = await supabase
        .from("coolbrain_conversations")
        .select("id")
        .eq("id", operation.conversationId)
        .maybeSingle();

      if (conversationError) {
        return jsonError("The saved conversation could not be loaded.", 503);
      }
      if (!conversation) {
        return jsonError("That saved conversation was not found.", 404);
      }
      conversationId = conversation.id;

      const { data: messages, error: messagesError } = await supabase
        .from("coolbrain_messages")
        .select("role, content")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(MAX_HISTORY_MESSAGES);

      if (messagesError) {
        return jsonError("The saved conversation could not be loaded.", 503);
      }
      history = fitStoredHistory(
        (messages ?? [])
          .reverse()
          .map((message) => ({
            role: message.role as "user" | "assistant",
            content: message.content,
          })),
      );
    } else {
      const { data: conversation, error: conversationError } = await supabase
        .from("coolbrain_conversations")
        .insert({
          user_id: user.id,
          title: operation.content.slice(0, 100),
        })
        .select("id")
        .single();

      if (conversationError || !conversation) {
        return jsonError("A saved conversation could not be started.", 503);
      }
      conversationId = conversation.id;
    }

    const { error: insertError } = await supabase
      .from("coolbrain_messages")
      .insert({
        conversation_id: conversationId,
        role: "user",
        content: storedContent,
        attachment_type: operation.image ? "image" : null,
      });

    if (insertError) {
      if (!operation.conversationId && conversationId) {
        await supabase
          .from("coolbrain_conversations")
          .delete()
          .eq("id", conversationId);
      }
      return jsonError("Your message could not be saved.", 503);
    }
  } else {
    history = operation.history.map(({ role, content }) => ({ role, content }));
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    PROVIDER_TIMEOUT_MS,
  );
  let groqStream: ReadableStream<Uint8Array>;
  try {
    groqStream = await openGroqTextStream(
      toGroqContents(history, operation.content, operation.image),
      controller.signal,
    );
  } catch (error) {
    clearTimeout(timeout);
    if (error instanceof GroqProviderError) {
      console.error("CoolBrain provider request failed", {
        status: error.status ?? "provider",
        model: COOLBRAIN_MODEL,
      });
      return providerErrorResponse(error.status);
    }
    console.error("CoolBrain provider connection failed.");
    return providerErrorResponse();
  }

  const eventEncoder = new TextEncoder();
  let downstreamCancelled = false;
  const eventStream = new ReadableStream<Uint8Array>({
    async start(streamController) {
      const sendEvent = (event: string, data: Record<string, unknown>) => {
        if (downstreamCancelled) return;
        streamController.enqueue(
          eventEncoder.encode(
            `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
          ),
        );
      };

      sendEvent("meta", { conversationId });
      let reply = "";
      try {
        for await (const text of readGroqText(groqStream)) {
          reply += text;
          sendEvent("token", { text });
        }

        if (!reply.trim()) {
          sendEvent("error", {
            error:
              "CoolBrain could not provide a safe response to that request. Try rephrasing it.",
          });
          return;
        }

        if (user && conversationId) {
          const admin = createAdminClient();
          const { error: saveError } = await admin.rpc(
            "append_coolbrain_assistant_message",
            {
              p_conversation_id: conversationId,
              p_user_id: user.id,
              p_content: reply,
            },
          );
          if (saveError) {
            console.error("CoolBrain assistant response could not be saved.");
            sendEvent("error", {
              error:
                "The response could not be saved to your history. You can copy it before leaving this chat.",
            });
            return;
          }
        }

        sendEvent("done", { conversationId });
      } catch (error) {
        if (downstreamCancelled) return;
        const status =
          error instanceof GroqProviderError ? error.status : undefined;
        console.error("CoolBrain response stream failed", {
          status: status ?? "stream",
        });
        sendEvent("error", {
          error: groqErrorResponse(status).message,
        });
      } finally {
        clearTimeout(timeout);
        if (!downstreamCancelled) streamController.close();
      }
    },
    cancel() {
      downstreamCancelled = true;
      controller.abort();
      clearTimeout(timeout);
    },
  });

  return new Response(eventStream, {
    headers: {
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Content-Type": "text/event-stream; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}
