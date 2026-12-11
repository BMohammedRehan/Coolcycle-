import { z } from "zod";

const MAX_IMAGE_BASE64_LENGTH = 2_100_000;
const MAX_AUDIO_BASE64_LENGTH = 5_600_000;

const imageAttachmentSchema = z
  .object({
    mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
    data: z
      .string()
      .min(4)
      .max(MAX_IMAGE_BASE64_LENGTH)
      .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/),
  })
  .strict();

const audioAttachmentSchema = z
  .object({
    mimeType: z.enum([
      "audio/mp4",
      "audio/mpeg",
      "audio/ogg",
      "audio/wav",
      "audio/webm",
    ]),
    data: z
      .string()
      .min(4)
      .max(MAX_AUDIO_BASE64_LENGTH)
      .regex(/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/),
  })
  .strict();

const historyMessageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z.string().min(1).max(8_000),
  })
  .strict();

export const coolBrainChatRequestSchema = z
  .object({
    operation: z.literal("chat"),
    content: z.string().trim().min(1).max(2_000),
    conversationId: z.string().uuid().nullable().optional(),
    history: z.array(historyMessageSchema).max(12).default([]),
    image: imageAttachmentSchema.optional(),
  })
  .strict();

export const coolBrainTranscriptionRequestSchema = z
  .object({
    operation: z.literal("transcribe"),
    audio: audioAttachmentSchema,
    language: z.enum(["en-US", "en-IN", "hi-IN", "bn-IN", "ur-PK"]),
  })
  .strict();

export const coolBrainRequestSchema = z.discriminatedUnion("operation", [
  coolBrainChatRequestSchema,
  coolBrainTranscriptionRequestSchema,
]);

export type CoolBrainChatRequest = z.infer<typeof coolBrainChatRequestSchema>;
export type CoolBrainTranscriptionRequest = z.infer<
  typeof coolBrainTranscriptionRequestSchema
>;
export type CoolBrainHistoryMessage = z.infer<typeof historyMessageSchema>;

export function decodedBase64Size(data: string) {
  const padding = data.endsWith("==") ? 2 : data.endsWith("=") ? 1 : 0;
  return Math.floor((data.length * 3) / 4) - padding;
}
