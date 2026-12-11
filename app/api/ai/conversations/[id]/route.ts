import { NextResponse } from "next/server";
import { z } from "zod";
import { getCoolBrainSession } from "@/lib/ai/session";
import { isSameOriginRequest } from "@/lib/security/request-origin";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const conversationIdSchema = z.string().uuid();

async function getConversationId(context: RouteContext) {
  const { id } = await context.params;
  return conversationIdSchema.safeParse(id);
}

export async function GET(_request: Request, context: RouteContext) {
  if (!hasSupabasePublicConfig()) {
    return NextResponse.json(
      { error: "Chat history is not configured." },
      { status: 503 },
    );
  }

  const parsedId = await getConversationId(context);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "The saved conversation was not found." },
      { status: 404 },
    );
  }

  const { supabase, user } = await getCoolBrainSession();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in with a verified email to view saved chats." },
      { status: 401 },
    );
  }

  const { data, error } = await supabase
    .from("coolbrain_messages")
    .select("id, role, content, attachment_type, created_at")
    .eq("conversation_id", parsedId.data)
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json(
      { error: "Chat history could not be loaded." },
      { status: 503 },
    );
  }
  if (!data?.length) {
    return NextResponse.json(
      { error: "The saved conversation was not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    messages: data.reverse(),
  });
}

export async function DELETE(request: Request, context: RouteContext) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "This request could not be verified." },
      { status: 403 },
    );
  }
  if (!hasSupabasePublicConfig()) {
    return NextResponse.json(
      { error: "Chat history is not configured." },
      { status: 503 },
    );
  }

  const parsedId = await getConversationId(context);
  if (!parsedId.success) {
    return NextResponse.json(
      { error: "The saved conversation was not found." },
      { status: 404 },
    );
  }

  const { supabase, user } = await getCoolBrainSession();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in with a verified email to clear saved chats." },
      { status: 401 },
    );
  }

  const { data, error } = await supabase
    .from("coolbrain_conversations")
    .delete()
    .eq("id", parsedId.data)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "The saved conversation could not be cleared." },
      { status: 503 },
    );
  }
  if (!data) {
    return NextResponse.json(
      { error: "The saved conversation was not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({ deleted: true });
}
