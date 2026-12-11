import { describe, expect, it } from "vitest";
import { readBoundedJson } from "../../lib/security/request-origin";

describe("bounded JSON request parsing", () => {
  it("parses a body within its size limit", async () => {
    const request = new Request("https://coolcycle.test/api/admin", {
      method: "POST",
      body: JSON.stringify({ value: true }),
    });

    await expect(readBoundedJson(request, 100)).resolves.toEqual({
      ok: true,
      value: { value: true },
    });
  });

  it("rejects an oversized body before JSON parsing", async () => {
    const request = new Request("https://coolcycle.test/api/admin", {
      method: "POST",
      body: JSON.stringify({ value: "too long" }),
    });

    await expect(readBoundedJson(request, 4)).resolves.toEqual({
      ok: false,
      reason: "too_large",
    });
  });
});
