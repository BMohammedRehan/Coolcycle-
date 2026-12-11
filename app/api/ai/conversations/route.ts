import { NextResponse } from "next/server";
import { getCoolBrainSession } from "@/lib/ai/session";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";

export async function GET() {
  if (!hasSupabasePublicConfig()) {
    return NextResponse.json({ authenticated: false, conversations: [] });
  }

  const { supabase, user } = await getCoolBrainSession();
  if (!user) {
    return NextResponse.json({ authenticated: false, conversations: [] });
  }

  const { data, error } = await supabase
    .from("coolbrain_conversations")
    .select("id, title, updated_at")
    .order("updated_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json(
      { error: "Chat history could not be loaded." },
      { status: 503 },
    );
  }

  return NextResponse.json({
    authenticated: true,
    conversations: data ?? [],
  });
}
