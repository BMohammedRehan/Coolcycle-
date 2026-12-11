import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/security/admin-access";
import {
  isSameOriginRequest,
  readBoundedJson,
} from "@/lib/security/request-origin";

export async function PATCH(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const body = await readBoundedJson(request, 1024);
  if (!body.ok || typeof body.value !== "object" || body.value === null) {
    return NextResponse.json(
      { error: "Invalid two-step verification setting." },
      { status: 400 },
    );
  }
  const required = (body.value as { required?: unknown }).required;
  if (typeof required !== "boolean") {
    return NextResponse.json(
      { error: "Invalid two-step verification setting." },
      { status: 400 },
    );
  }

  const access = await getAdminAccess();
  if (
    !access.isAdmin ||
    !access.client ||
    !access.user ||
    access.requiresMfa ||
    access.currentLevel !== "aal2"
  ) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  if (required) {
    const { data, error } = await access.client.auth.mfa.listFactors();
    if (error || data.totp.length === 0) {
      return NextResponse.json(
        {
          error:
            "Verify an authenticator before requiring two-step verification.",
        },
        { status: 400 },
      );
    }
  }

  const { error } = await access.client.rpc("set_admin_mfa_required", {
    p_required: required,
  });
  if (error) {
    return NextResponse.json(
      { error: "The two-step verification setting could not be saved." },
      { status: 500 },
    );
  }

  return NextResponse.json({ required });
}
