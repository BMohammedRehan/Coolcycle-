import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function getCoolBrainSession() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  return {
    supabase,
    user:
      !error && data.user?.email_confirmed_at
        ? {
            id: data.user.id,
          }
        : null,
  };
}
