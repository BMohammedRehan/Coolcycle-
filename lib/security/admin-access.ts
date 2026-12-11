import { hasSupabasePublicConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { isAdminRole } from "@/lib/security/admin-role";

export async function getAdminAccess() {
  if (!hasSupabasePublicConfig()) {
    return {
      client: null,
      user: null,
      isAdmin: false,
      requiresMfa: false,
      currentLevel: null,
    };
  }

  const client = await createClient();
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser();

  if (userError || !user?.email_confirmed_at) {
    return {
      client,
      user: null,
      isAdmin: false,
      requiresMfa: false,
      currentLevel: null,
    };
  }

  const { data: profile, error: profileError } = await client
    .from("profiles")
    .select("role, mfa_required")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !isAdminRole(profile?.role)) {
    return {
      client,
      user,
      isAdmin: false,
      requiresMfa: false,
      currentLevel: null,
    };
  }

  const { data: assurance, error: assuranceError } =
    await client.auth.mfa.getAuthenticatorAssuranceLevel();
  if (assuranceError) {
    return {
      client,
      user,
      isAdmin: false,
      requiresMfa: false,
      currentLevel: null,
    };
  }

  return {
    client,
    user,
    isAdmin: true,
    requiresMfa:
      (profile.mfa_required || assurance.nextLevel === "aal2") &&
      assurance.currentLevel !== "aal2",
    currentLevel: assurance.currentLevel,
  };
}
