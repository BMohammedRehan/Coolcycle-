import { describe, expect, it } from "vitest";
import { safeInternalPath } from "../../lib/security/redirect";

describe("internal redirect validation", () => {
  it("preserves an internal route and its query string", () => {
    expect(safeInternalPath("/orders/123?tab=active")).toBe(
      "/orders/123?tab=active",
    );
  });

  it("rejects absolute, protocol-relative, and backslash redirects", () => {
    expect(safeInternalPath("https://example.com")).toBe("/account");
    expect(safeInternalPath("//example.com")).toBe("/account");
    expect(safeInternalPath("/\\\\example.com")).toBe("/account");
  });

  it("uses the caller fallback for an empty path", () => {
    expect(safeInternalPath(null, "/account/settings")).toBe(
      "/account/settings",
    );
  });
});
