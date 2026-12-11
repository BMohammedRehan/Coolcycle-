"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, LockKeyhole, Snowflake } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  isStrongPassword,
  type UserProfile,
} from "@/lib/supabase/profile";

type AccountUser = {
  id: string;
  email: string;
  emailConfirmed: boolean;
};

type AccountExperienceProps = {
  configured: boolean;
  initialUser: AccountUser | null;
  initialProfile: UserProfile | null;
  profileError: boolean;
  nextPath: string;
  callbackError: boolean;
  setupRequired: boolean;
  accountDeleted: boolean;
};

type AuthMode = "sign-in" | "sign-up" | "reset";

function authErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (message.includes("invalid login credentials")) {
    return "The email or password is incorrect.";
  }
  if (message.includes("email not confirmed")) {
    return "Verify your email from the link in your inbox before signing in.";
  }
  if (message.includes("rate limit") || message.includes("too many requests")) {
    return "Too many attempts. Wait a little while, then try again.";
  }
  if (message.includes("already registered")) {
    return "If you already have an account, sign in or request a password reset.";
  }

  return "We could not complete that request. Check your details and try again.";
}

export function AccountExperience({
  configured,
  initialUser,
  initialProfile,
  profileError,
  nextPath,
  callbackError,
  setupRequired,
  accountDeleted,
}: AccountExperienceProps) {
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(initialUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showResend, setShowResend] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (mode === "sign-up" && !isStrongPassword(password)) {
      setError(
        "Use at least 12 characters with uppercase, lowercase, a number, and a symbol.",
      );
      return;
    }
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const normalizedEmail = email.trim().toLowerCase();

      if (mode === "sign-up") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { display_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        });
        if (signUpError) throw signUpError;

        if (data.session && data.user?.email_confirmed_at) {
          window.location.assign(nextPath);
          return;
        }

        setNotice(
          "Check your inbox for the verification link. You must verify your email before using protected account features.",
        );
        setPassword("");
      } else if (mode === "sign-in") {
        const { data, error: signInError } =
          await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });
        if (signInError) throw signInError;

        if (!data.user.email_confirmed_at) {
          setNotice(
            "Verify your email using the link in your inbox before continuing.",
          );
          return;
        }

        window.location.assign(nextPath);
        return;
      } else {
        const recoveryPath = "/account/settings?mode=reset";
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          {
            redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(recoveryPath)}`,
          },
        );
        if (resetError) throw resetError;

        setNotice(
          "If an account matches that email, a password reset link is on its way.",
        );
      }
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message.toLowerCase() : "";
      if (message.includes("email not confirmed")) {
        setShowResend(true);
      }
      setError(authErrorMessage(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resendVerification() {
    setError("");
    setNotice("");
    setIsSubmitting(true);
    try {
      const supabase = createClient();
      const { error: resendError } = await supabase.auth.resend({
        type: "signup",
        email: initialUser?.email ?? email.trim().toLowerCase(),
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (resendError) throw resendError;
      setNotice(
        "If the address can receive a verification email, a fresh link is on its way.",
      );
    } catch (resendError) {
      setError(authErrorMessage(resendError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function signInWithGoogle() {
    setError("");
    setNotice("");
    setIsSubmitting(true);

    try {
      const { error: oauthError } = await createClient().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      });
      if (oauthError) throw oauthError;
    } catch (oauthError) {
      setError(authErrorMessage(oauthError));
      setIsSubmitting(false);
    }
  }

  async function signOut() {
    setError("");
    setIsSubmitting(true);
    try {
      const { error: signOutError } = await createClient().auth.signOut();
      if (signOutError) throw signOutError;
      window.location.assign("/account");
    } catch (signOutError) {
      setError(authErrorMessage(signOutError));
      setIsSubmitting(false);
    }
  }

  if (!configured) {
    return (
      <div className="account-card" role="status">
        <h2>Account sign-in is not configured</h2>
        <p>
          Add the Supabase URL and publishable key to your local environment,
          then restart the app.
        </p>
      </div>
    );
  }

  if (setupRequired) {
    return (
      <div className="account-card" role="alert">
        <h2>Account services need setup</h2>
        <p>
          Configure Supabase environment variables and apply the profile
          migration before using account features.
        </p>
      </div>
    );
  }

  if (callbackError) {
    return (
      <div className="account-card" role="alert">
        <h2>That email link could not be verified</h2>
        <p>
          It may have expired or already been used. Request a new link and try
          again.
        </p>
      </div>
    );
  }

  if (accountDeleted) {
    return (
      <div className="account-card">
        <h2>Your account has been deleted</h2>
        <p>Your CoolCycle account and profile were permanently removed.</p>
      </div>
    );
  }

  if (initialUser && !initialUser.emailConfirmed) {
    return (
      <section className="account-card">
        <span className="account-icon">
          <LockKeyhole size={21} />
        </span>
        <h2>Verify your email to continue</h2>
        <p>
          We sent a verification link to <strong>{initialUser.email}</strong>.
          Protected account features stay locked until verification.
        </p>
        {notice && (
          <p className="account-success" role="status">
            {notice}
          </p>
        )}
        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="cool-button cool-button-primary account-submit"
          onClick={resendVerification}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sending…" : "Resend verification email"}
        </button>
        <button
          className="account-text-button"
          onClick={signOut}
          disabled={isSubmitting}
        >
          Sign out
        </button>
      </section>
    );
  }

  if (initialUser) {
    return (
      <section className="account-card">
        <span className="account-icon">
          <CheckCircle2 size={21} />
        </span>
        <h2>
          Welcome back
          {initialProfile?.display_name
            ? `, ${initialProfile.display_name}`
            : ""}
        </h2>
        <p>
          Signed in as <strong>{initialUser.email}</strong>
        </p>
        {profileError && (
          <p className="account-error" role="alert">
            Your profile could not be loaded. Check that the Supabase profile
            migration has been applied.
          </p>
        )}
        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}
        <div className="account-actions">
          <Link
            className="cool-button cool-button-primary"
            href="/account/settings"
          >
            Account settings <ArrowRight size={16} />
          </Link>
          <button
            className="account-text-button"
            onClick={signOut}
            disabled={isSubmitting}
          >
            Sign out
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="account-card">
      <span className="account-icon">
        <Snowflake size={21} />
      </span>
      <h2>
        {mode === "sign-up"
          ? "Create your account"
          : mode === "reset"
            ? "Reset your password"
            : "Sign in to CoolCycle"}
      </h2>
      <p>
        {mode === "reset"
          ? "We’ll email you a secure password reset link."
          : "Sign in with Google or use your email to manage your CoolCycle account."}
      </p>

      {mode !== "reset" && (
        <>
          <button
            className="account-google-button"
            type="button"
            onClick={signInWithGoogle}
            disabled={isSubmitting}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="19"
              height="19"
            >
              <path
                fill="#4285F4"
                d="M21.6 12.2c0-.7-.1-1.5-.2-2.2H12v4.3h5.4a4.6 4.6 0 0 1-2 3v2.6h3.2c1.9-1.7 3-4.3 3-7.7Z"
              />
              <path
                fill="#34A853"
                d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.6c-.9.6-2 1-3.4 1a5.9 5.9 0 0 1-5.5-4.1H3.2v2.7A10 10 0 0 0 12 22Z"
              />
              <path
                fill="#FBBC05"
                d="M6.5 13.9A6 6 0 0 1 6.2 12c0-.7.1-1.3.3-1.9V7.4H3.2A10 10 0 0 0 2 12c0 1.6.4 3.2 1.2 4.6l3.3-2.7Z"
              />
              <path
                fill="#EA4335"
                d="M12 6a5.4 5.4 0 0 1 3.8 1.5l2.9-2.9A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.8 5.4l3.3 2.7A5.9 5.9 0 0 1 12 6Z"
              />
            </svg>
            Continue with Google
          </button>
          <div className="account-divider-with-label">
            <span>or continue with email</span>
          </div>
        </>
      )}

      <form className="account-form" onSubmit={submit}>
        {mode === "sign-up" && (
          <div className="account-field">
            <label htmlFor="account-name">Display name</label>
            <input
              id="account-name"
              autoComplete="name"
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
        )}
        <div className="account-field">
          <label htmlFor="account-email">Email address</label>
          <input
            id="account-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        {mode !== "reset" && (
          <div className="account-field">
            <label htmlFor="account-password">Password</label>
            <input
              id="account-password"
              type="password"
              autoComplete={
                mode === "sign-up" ? "new-password" : "current-password"
              }
              required
              minLength={mode === "sign-up" ? 12 : 1}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {mode === "sign-up" && (
              <small>
                Use at least 12 characters with uppercase, lowercase, a number,
                and a symbol.
              </small>
            )}
          </div>
        )}

        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="account-success" role="status">
            {notice}
          </p>
        )}
        {showResend && (
          <button
            className="account-link-button"
            type="button"
            onClick={resendVerification}
            disabled={isSubmitting}
          >
            Resend verification email
          </button>
        )}
        <button
          className="cool-button cool-button-primary account-submit"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Please wait…"
            : mode === "sign-up"
              ? "Create account"
              : mode === "reset"
                ? "Send reset link"
                : "Sign in"}
          <ArrowRight size={16} />
        </button>
      </form>

      <div className="account-mode-actions">
        {mode === "sign-in" && (
          <>
            <button
              className="account-text-button"
              onClick={() => {
                setMode("reset");
                setError("");
                setNotice("");
                setShowResend(false);
              }}
            >
              Forgot password?
            </button>
            <p>
              New to CoolCycle?{" "}
              <button
                className="account-link-button"
                onClick={() => {
                  setMode("sign-up");
                  setError("");
                  setNotice("");
                  setShowResend(false);
                }}
              >
                Create an account
              </button>
            </p>
          </>
        )}
        {mode !== "sign-in" && (
          <button
            className="account-link-button"
            onClick={() => {
              setMode("sign-in");
              setError("");
              setNotice("");
              setShowResend(false);
            }}
          >
            Back to sign in
          </button>
        )}
      </div>
      <p className="account-security-note">
        Email verification is required before account settings are available.
      </p>
    </section>
  );
}
