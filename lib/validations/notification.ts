import { z } from "zod";

function isSafeNotificationLink(value: string) {
  return (
    value === "" ||
    (value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\")) ||
    /^https:\/\/[^\s]+$/i.test(value)
  );
}

export const notificationInputSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    message: z.string().trim().min(1).max(5000),
    type: z.enum(["info", "offer", "alert"]),
    link: z.string().trim().max(2048).refine(isSafeNotificationLink),
    targetAudience: z.enum(["all", "selected"]),
    targetUserIds: z.array(z.string().uuid()).max(200),
    scheduledFor: z.string().datetime({ offset: true }).nullable(),
    expiresAt: z.string().datetime({ offset: true }).nullable(),
  })
  .superRefine((value, context) => {
    if (
      value.targetAudience === "selected" &&
      value.targetUserIds.length === 0
    ) {
      context.addIssue({
        code: "custom",
        path: ["targetUserIds"],
        message: "Choose at least one recipient.",
      });
    }

    if (value.targetAudience === "all" && value.targetUserIds.length > 0) {
      context.addIssue({
        code: "custom",
        path: ["targetUserIds"],
        message: "Remove selected recipients for an all-user notice.",
      });
    }

    if (new Set(value.targetUserIds).size !== value.targetUserIds.length) {
      context.addIssue({
        code: "custom",
        path: ["targetUserIds"],
        message: "Recipient selection contains duplicates.",
      });
    }

    const expiry = value.expiresAt ? Date.parse(value.expiresAt) : null;
    const start = value.scheduledFor
      ? Date.parse(value.scheduledFor)
      : Date.now();
    if (expiry !== null && expiry <= start) {
      context.addIssue({
        code: "custom",
        path: ["expiresAt"],
        message: "Expiry must be after the send time.",
      });
    }
  });

export type NotificationInput = z.infer<typeof notificationInputSchema>;
