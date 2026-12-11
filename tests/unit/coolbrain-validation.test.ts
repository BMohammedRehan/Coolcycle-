import { describe, expect, it } from "vitest";
import {
  coolBrainRequestSchema,
  decodedBase64Size,
} from "../../lib/validations/coolbrain";

describe("CoolBrain request validation", () => {
  it("accepts a bounded text chat request", () => {
    expect(
      coolBrainRequestSchema.safeParse({
        operation: "chat",
        content: "What is this circuit component?",
      }).success,
    ).toBe(true);
  });

  it("rejects invalid image types and malformed base64", () => {
    expect(
      coolBrainRequestSchema.safeParse({
        operation: "chat",
        content: "Identify this.",
        image: { mimeType: "image/svg+xml", data: "PHN2Zz4=" },
      }).success,
    ).toBe(false);
    expect(
      coolBrainRequestSchema.safeParse({
        operation: "chat",
        content: "Identify this.",
        image: { mimeType: "image/jpeg", data: "not base64!" },
      }).success,
    ).toBe(false);
  });

  it("limits history and transcription payload structure", () => {
    expect(
      coolBrainRequestSchema.safeParse({
        operation: "chat",
        content: "Question",
        history: Array.from({ length: 13 }, () => ({
          role: "user",
          content: "Previous question",
        })),
      }).success,
    ).toBe(false);
    expect(
      coolBrainRequestSchema.safeParse({
        operation: "transcribe",
        language: "fr-FR",
        audio: { mimeType: "audio/webm", data: "YQ==" },
      }).success,
    ).toBe(false);
  });

  it("calculates decoded base64 byte lengths", () => {
    expect(decodedBase64Size("YQ==")).toBe(1);
    expect(decodedBase64Size("YWI=")).toBe(2);
    expect(decodedBase64Size("YWJj")).toBe(3);
  });
});
