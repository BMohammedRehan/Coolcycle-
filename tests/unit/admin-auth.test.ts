import { describe, expect, it } from "vitest";
import { isAdminRole } from "../../lib/security/admin-role";

describe("admin role security", () => {
  it("allows only the exact admin role", () => {
    expect(isAdminRole("admin")).toBe(true);
    expect(isAdminRole("user")).toBe(false);
    expect(isAdminRole(null)).toBe(false);
  });
});
