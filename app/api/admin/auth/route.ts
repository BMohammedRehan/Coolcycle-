import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/security/admin-access";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const access = await getAdminAccess();
  if (!access.isAdmin || !access.client || !access.user) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  if (access.requiresMfa) {
    return NextResponse.json({ requiresMfa: true });
  }

  const { error } = await access.client.rpc("record_admin_login");
  if (error) {
    return NextResponse.json({ error: "Access denied." }, { status: 503 });
  }

  return NextResponse.json({ authenticated: true });
}
