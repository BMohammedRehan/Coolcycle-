import "server-only";

import { createHmac } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";

const REQUESTS_PER_MINUTE = 10;
const REQUESTS_PER_DAY = 100;

export async function consumeCoolBrainRateLimit(actor: string) {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) {
    throw new Error("The CoolBrain rate limiter is not configured.");
  }

  const keyHash = createHmac("sha256", serviceRoleKey)
    .update(`coolbrain-rate-limit:v1:${actor}`)
    .digest("hex");
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("consume_coolbrain_rate_limit", {
    p_key_hash: keyHash,
    p_max_per_minute: REQUESTS_PER_MINUTE,
    p_max_per_day: REQUESTS_PER_DAY,
  });

  if (error) {
    throw new Error("The CoolBrain rate limit could not be checked.");
  }

  return data === true;
}

export function getCoolBrainActor(
  userId: string | null,
  request: Request,
) {
  if (userId) return `user:${userId}`;

  const address =
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  return `guest:${address}`;
}
