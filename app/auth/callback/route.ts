import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import {
  getSupabasePublicConfig,
  hasSupabasePublicConfig,
} from "@/lib/supabase/config";
import { safeInternalPath } from "@/lib/security/redirect";

function isEmailOtpType(value: string): value is EmailOtpType {
  return [
    "signup",
    "email",
    "recovery",
    "invite",
    "magiclink",
    "email_change",
  ].includes(value);
}

export async function GET(request: NextRequest) {
  if (!hasSupabasePublicConfig()) {
    return NextResponse.redirect(
      new URL("/account?setup=required", request.url),
    );
  }

  const { url, key } = getSupabasePublicConfig();
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const otpType = request.nextUrl.searchParams.get("type");
  const nextPath = safeInternalPath(request.nextUrl.searchParams.get("next"));
  let response = NextResponse.redirect(new URL(nextPath, request.url));

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.redirect(new URL(nextPath, request.url));
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        new URL("/account?auth_error=callback", request.url),
      );
    }
    return response;
  }

  if (tokenHash && otpType && isEmailOtpType(otpType)) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: otpType as EmailOtpType,
    });
    if (error) {
      return NextResponse.redirect(
        new URL("/account?auth_error=callback", request.url),
      );
    }
    return response;
  }

  return NextResponse.redirect(
    new URL("/account?auth_error=callback", request.url),
  );
}
