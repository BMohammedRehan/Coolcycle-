import { describe, expect, it } from "vitest";
import { notificationInputSchema } from "../../lib/validations/notification";

const validNotification = {
  title: "Service update",
  message: "Your booking is confirmed.",
  type: "info",
  link: "/services/history",
  targetAudience: "all",
  targetUserIds: [],
  scheduledFor: null,
  expiresAt: null,
};

describe("admin notification validation", () => {
  it("accepts a safe all-user notification", () => {
    expect(notificationInputSchema.safeParse(validNotification).success).toBe(
      true,
    );
  });

  it("rejects unsafe links and selected audiences without recipients", () => {
    expect(
      notificationInputSchema.safeParse({
        ...validNotification,
        link: "javascript:alert(1)",
      }).success,
    ).toBe(false);
    expect(
      notificationInputSchema.safeParse({
        ...validNotification,
        targetAudience: "selected",
      }).success,
    ).toBe(false);
  });

  it("rejects expiry before the scheduled send time", () => {
    expect(
      notificationInputSchema.safeParse({
        ...validNotification,
        scheduledFor: "2030-01-02T00:00:00.000Z",
        expiresAt: "2030-01-01T00:00:00.000Z",
      }).success,
    ).toBe(false);
  });
});
