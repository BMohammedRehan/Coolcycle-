"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Snowflake,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { safeInternalPath } from "@/lib/security/redirect";

type AccessResponse = {
  authenticated?: boolean;
  requiresMfa?: boolean;
  error?: string;
};

function getAdminReturnPath() {
  const requested = safeInternalPath(
    new URLSearchParams(window.location.search).get("next"),
    "/mission-control",
  );
  return requested === "/mission-control" || requested.startsWith("/admin/")
    ? requested
    : "/mission-control";
}

export function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [factorId, setFactorId] = useState("");
  const [step, setStep] = useState<"credentials" | "mfa">("credentials");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function checkAdminAccess(client = createClient()) {
    const response = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    const result = (await response.json()) as AccessResponse;

    if (!response.ok) {
      await client.auth.signOut({ scope: "local" });
      setStep("credentials");
      setFactorId("");
      setError("Access denied.");
      setNotice("");
      return;
    }

    if (result.requiresMfa) {
      const { data, error: factorError } = await client.auth.mfa.listFactors();
      const factor = data?.totp.find((item) => item.status === "verified");
      if (factorError || !factor) {
        await client.auth.signOut({ scope: "local" });
        setError("Access denied.");
        setStep("credentials");
        return;
      }

      setFactorId(factor.id);
      setVerificationCode("");
      setStep("mfa");
      setError("");
      setNotice("Enter the current code from your authenticator app.");
      return;
    }

    if (result.authenticated) {
      window.location.assign(getAdminReturnPath());
      return;
    }

    setError("Access denied.");
  }

  useEffect(() => {
    let active = true;

    async function checkExistingSession() {
      setIsSubmitting(true);
      try {
        const client = createClient();
        const {
          data: { user },
        } = await client.auth.getUser();
        if (active && user) {
          await checkAdminAccess(client);
        }
      } catch {
        if (active) setError("Access denied.");
      } finally {
        if (active) setIsSubmitting(false);
      }
    }

    if (new URLSearchParams(window.location.search).get("denied") === "1") {
      setError("Access denied.");
    }
    void checkExistingSession();
    return () => {
      active = false;
    };
  }, []);

  async function submitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      const client = createClient();
      const { error: signInError } = await client.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInError) {
        setError("Access denied.");
        return;
      }

      setPassword("");
      await checkAdminAccess(client);
    } catch {
      setError("Access denied.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitMfa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const code = verificationCode.replace(/\s/g, "");
    if (!/^\d{6,8}$/.test(code) || !factorId) {
      setError("Enter a valid authenticator code.");
      return;
    }

    setIsSubmitting(true);
    try {
      const client = createClient();
      const { error: verifyError } = await client.auth.mfa.challengeAndVerify({
        factorId,
        code,
      });
      if (verifyError) {
        setError("Access denied.");
        return;
      }

      await checkAdminAccess(client);
    } catch {
      setError("Access denied.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="admin-auth-page">
      <div className="admin-auth-grid" />
      <div className="admin-auth-brand">
        <span className="brand-mark">
          <Snowflake size={20} />
        </span>
        <strong>CoolCycle</strong>
      </div>
      <section className="admin-login-card glass-card">
        <div className="admin-login-icon">
          {step === "mfa" ? <KeyRound size={23} /> : <LockKeyhole size={23} />}
        </div>
        <div className="eyebrow">Restricted workspace</div>
        <h1>Mission control.</h1>
        <p>
          {step === "mfa"
            ? "Verify with your authenticator app to continue."
            : "Sign in with an authorized CoolCycle administrator account."}
        </p>

        {step === "mfa" ? (
          <form onSubmit={submitMfa} className="admin-login-form">
            <label htmlFor="admin-mfa-code">Authenticator code</label>
            <input
              id="admin-mfa-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,8}"
              maxLength={8}
              autoFocus
              value={verificationCode}
              onChange={(event) => setVerificationCode(event.target.value)}
              required
            />
            {error && (
              <div className="admin-login-error" role="alert">
                {error}
              </div>
            )}
            {notice && <p role="status">{notice}</p>}
            <button
              type="submit"
              className="cool-button cool-button-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Verifying…" : "Verify and continue"}
              <ArrowRight size={17} />
            </button>
          </form>
        ) : (
          <form onSubmit={submitCredentials} className="admin-login-form">
            <label htmlFor="admin-email">Administrator email</label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {error && (
              <div className="admin-login-error" role="alert">
                {error}
              </div>
            )}
            <button
              type="submit"
              className="cool-button cool-button-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Verifying access…" : "Enter mission control"}
              <ArrowRight size={17} />
            </button>
          </form>
        )}

        <div className="admin-login-note">
          <ShieldCheck size={15} /> Access is verified against your signed-in
          account and server-side admin role.
        </div>
        <Link href="/" className="admin-back-link">
          Return to CoolCycle <ArrowRight size={14} />
        </Link>
      </section>
    </main>
  );
}
