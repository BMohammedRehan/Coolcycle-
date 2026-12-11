import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/security/admin-access";

export async function GET() {
  const access = await getAdminAccess();
  if (!access.isAdmin || !access.client || access.requiresMfa) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const { data, error } = await access.client.rpc("admin_list_confirmed_users");
  if (error) {
    return NextResponse.json(
      { error: "The user list could not be loaded." },
      { status: 500 },
    );
  }

  const users: Array<{
    id: string;
    email: string;
    display_name: string | null;
  }> = data ?? [];
  return NextResponse.json({
    users: users.slice(0, 1000).map((user) => ({
      id: user.id,
      email: user.email,
      displayName: user.display_name || user.email,
    })),
    truncated: users.length > 1000,
  });
}
