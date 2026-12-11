import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AccountExperience } from "@/components/account/AccountExperience";
import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";
import type { UserProfile } from "@/lib/supabase/profile";
import { safeInternalPath } from "@/lib/security/redirect";

type AccountPageProps = {
  searchParams: Promise<{
    next?: string;
    setup?: string;
    auth_error?: string;
    deleted?: string;
  }>;
};

export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams;
  const configured = hasSupabasePublicConfig();
  let initialUser: {
    id: string;
    email: string;
    emailConfirmed: boolean;
  } | null = null;
  let initialProfile: UserProfile | null = null;
  let profileError = false;

  if (configured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();

    if (data.user) {
      initialUser = {
        id: data.user.id,
        email: data.user.email ?? "",
        emailConfirmed: Boolean(data.user.email_confirmed_at),
      };

      if (initialUser.emailConfirmed) {
        const { data: profile, error } = await supabase
          .from("profiles")
          .select("id, display_name, role, notification_preferences")
          .eq("id", data.user.id)
          .maybeSingle();
        initialProfile = profile as UserProfile | null;
        profileError = Boolean(error) || !profile;
      }
    }
  }

  return (
    <main className="landing-page min-h-screen flex flex-col">
      <Navbar />
      <div className="account-page-content">
        <div className="account-page-heading">
          <div className="eyebrow">CoolCycle account</div>
          <h1>My Account</h1>
          <p>Sign in to manage your profile and account preferences.</p>
        </div>
        <AccountExperience
          configured={configured}
          initialUser={initialUser}
          initialProfile={initialProfile}
          profileError={profileError}
          nextPath={safeInternalPath(params.next, "/account/settings")}
          callbackError={params.auth_error === "callback"}
          setupRequired={params.setup === "required"}
          accountDeleted={params.deleted === "true"}
        />
      </div>
      <Footer />
    </main>
  );
}
