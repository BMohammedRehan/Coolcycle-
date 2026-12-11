import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!hasSupabasePublicConfig()) {
    return NextResponse.json(
      { error: "Account services are not configured." },
      { status: 503 },
    );
  }

  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "This request could not be verified." },
      { status: 403 },
    );
  }

  let body: { confirmEmail?: string };
  try {
    body = (await request.json()) as { confirmEmail?: string };
  } catch {
    return NextResponse.json(
      { error: "A valid confirmation is required." },
      { status: 400 },
    );
  }

  const supabase = await createClient();
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) {
    return NextResponse.json(
      { error: "Sign in again before deleting your account." },
      { status: 401 },
    );
  }

  if (!data.user.email_confirmed_at) {
    return NextResponse.json(
      { error: "Verify your email before deleting your account." },
      { status: 403 },
    );
  }

  if (
    typeof body.confirmEmail !== "string" ||
    body.confirmEmail.trim().toLowerCase() !== data.user.email?.toLowerCase()
  ) {
    return NextResponse.json(
      { error: "Enter your account email to confirm deletion." },
      { status: 400 },
    );
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Account deletion is not configured on this server." },
      { status: 503 },
    );
  }

  const { error: signOutError } = await supabase.auth.signOut({
    scope: "local",
  });
  if (signOutError) {
    return NextResponse.json(
      { error: "Sign out before deletion could not be completed." },
      { status: 500 },
    );
  }

  const admin = createAdminClient();
  const { error: deleteError } = await admin.auth.admin.deleteUser(
    data.user.id,
  );
  if (deleteError) {
    return NextResponse.json(
      { error: "Your account could not be deleted. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json({ deleted: true });
}
