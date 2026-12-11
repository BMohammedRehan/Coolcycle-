import { redirect } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AccountSettings } from "@/components/account/AccountSettings";
import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";
import type { UserProfile } from "@/lib/supabase/profile";

type AccountSettingsPageProps = {
  searchParams: Promise<{ mode?: string }>;
};

export const dynamic = "force-dynamic";

export default async function AccountSettingsPage({
  searchParams,
}: AccountSettingsPageProps) {
  if (!hasSupabasePublicConfig()) {
    redirect("/account?setup=required");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    redirect("/account?next=%2Faccount%2Fsettings");
  }
  if (!data.user.email_confirmed_at) {
    redirect("/account");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, display_name, role, notification_preferences")
    .eq("id", data.user.id)
    .maybeSingle();
  const params = await searchParams;

  return (
    <main className="landing-page min-h-screen flex flex-col">
      <Navbar />
      <div className="account-page-content">
        <div className="account-page-heading">
          <div className="eyebrow">CoolCycle account</div>
          <h1>Account settings</h1>
          <p>Update your profile, security, and notification preferences.</p>
        </div>
        <AccountSettings
          userId={data.user.id}
          email={data.user.email ?? ""}
          initialProfile={profile as UserProfile | null}
          profileError={Boolean(profileError) || !profile}
          passwordResetMode={params.mode === "reset"}
        />
      </div>
      <Footer />
    </main>
  );
}
