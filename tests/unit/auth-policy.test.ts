import { describe, expect, it } from "vitest";
import { isStrongPassword } from "../../lib/supabase/profile";

describe("strong password policy", () => {
  it("accepts a 12-character password with mixed character types", () => {
    expect(isStrongPassword("CoolCyclePass1!")).toBe(true);
  });

  it("rejects passwords that are too short or lack character variety", () => {
    expect(isStrongPassword("Cool1!")).toBe(false);
    expect(isStrongPassword("coolcyclepassword")).toBe(false);
    expect(isStrongPassword("COOLCYCLE123!")).toBe(false);
  });
});
