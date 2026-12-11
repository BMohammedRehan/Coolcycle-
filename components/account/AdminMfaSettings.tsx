"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type TotpSetup = {
  factorId: string;
  qrCode: string;
  secret: string;
};

export function AdminMfaSettings() {
  const [verifiedFactorId, setVerifiedFactorId] = useState("");
  const [unverifiedFactorId, setUnverifiedFactorId] = useState("");
  const [setup, setSetup] = useState<TotpSetup | null>(null);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadFactors() {
      try {
        const { data, error: factorError } =
          await createClient().auth.mfa.listFactors();
        if (factorError) throw factorError;
        if (!active) return;
        setVerifiedFactorId(data.totp[0]?.id ?? "");
        setUnverifiedFactorId(
          data.all.find(
            (factor) =>
              factor.factor_type === "totp" && factor.status === "unverified",
          )?.id ?? "",
        );
      } catch {
        if (active) setError("Two-step security could not be checked.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadFactors();
    return () => {
      active = false;
    };
  }, []);

  async function beginSetup() {
    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const client = createClient();
      if (unverifiedFactorId) {
        const { error: removeError } = await client.auth.mfa.unenroll({
          factorId: unverifiedFactorId,
        });
        if (removeError) throw removeError;
        setUnverifiedFactorId("");
      }

      const { data, error: enrollError } = await client.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "CoolCycle administrator",
        issuer: "CoolCycle",
      });
      if (enrollError) throw enrollError;
      setSetup({
        factorId: data.id,
        qrCode: data.totp.qr_code,
        secret: data.totp.secret,
      });
      setCode("");
    } catch {
      setError("Authenticator setup could not be started. Try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function verifySetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!setup || !/^\d{6,8}$/.test(code.replace(/\s/g, ""))) {
      setError("Enter the current code from your authenticator app.");
      return;
    }

    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const client = createClient();
      const { error: verifyError } = await client.auth.mfa.challengeAndVerify({
        factorId: setup.factorId,
        code: code.replace(/\s/g, ""),
      });
      if (verifyError) throw verifyError;
      const response = await fetch("/api/admin/mfa-required", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ required: true }),
      });
      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        const { error: cleanupError } = await client.auth.mfa.unenroll({
          factorId: setup.factorId,
        });
        if (cleanupError) {
          setVerifiedFactorId(setup.factorId);
          setSetup(null);
          setError(
            "Authenticator enrollment completed, but its required policy could not be saved. Contact a trusted operator before continuing.",
          );
          return;
        }
        throw new Error(
          result.error ?? "The admin MFA policy could not be enabled.",
        );
      }
      setVerifiedFactorId(setup.factorId);
      setUnverifiedFactorId("");
      setSetup(null);
      setCode("");
      setNotice("Two-step verification is enabled for this admin account.");
    } catch {
      setError(
        "Two-step verification could not be enabled. Check the code and server configuration, then try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function disableMfa(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\d{6,8}$/.test(code.replace(/\s/g, ""))) {
      setError("Enter the current code from your authenticator app.");
      return;
    }

    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const client = createClient();
      const { error: verifyError } = await client.auth.mfa.challengeAndVerify({
        factorId: verifiedFactorId,
        code: code.replace(/\s/g, ""),
      });
      if (verifyError) throw verifyError;
      const policyResponse = await fetch("/api/admin/mfa-required", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ required: false }),
      });
      if (!policyResponse.ok) {
        const result = (await policyResponse.json()) as { error?: string };
        throw new Error(
          result.error ?? "The admin MFA policy could not be changed.",
        );
      }
      const { error: removeError } = await client.auth.mfa.unenroll({
        factorId: verifiedFactorId,
      });
      if (removeError) throw removeError;
      setVerifiedFactorId("");
      setCode("");
      setNotice("Two-step verification has been disabled.");
    } catch {
      setError(
        "Two-step verification could not be changed. Check the code and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function cancelSetup() {
    setSetup(null);
    setCode("");
  }

  return (
    <section className="admin-mfa-settings" aria-labelledby="admin-mfa-heading">
      <div className="account-section-heading">
        <span className="account-icon">
          <ShieldCheck size={20} />
        </span>
        <div>
          <h2 id="admin-mfa-heading">Admin two-step verification</h2>
          <p>Optional authenticator-app verification for admin access.</p>
        </div>
      </div>

      {isLoading ? (
        <p className="admin-mfa-status" role="status">
          Checking authenticator setup…
        </p>
      ) : setup ? (
        <form className="account-form" onSubmit={verifySetup}>
          <p className="admin-mfa-status">
            Scan the QR code in your authenticator app, then enter its current
            code.
          </p>
          <Image
            className="admin-mfa-qr"
            src={`data:image/svg+xml;utf-8,${encodeURIComponent(setup.qrCode)}`}
            alt="QR code for CoolCycle administrator two-step verification"
            width={220}
            height={220}
            unoptimized
          />
          <p className="admin-mfa-secret">
            Manual setup key: <code>{setup.secret}</code>
          </p>
          <label className="account-field">
            <span>Authenticator code</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,8}"
              maxLength={8}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              required
            />
          </label>
          <div className="admin-notification-form-actions">
            <button
              type="button"
              className="cool-button cool-button-secondary"
              onClick={cancelSetup}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cool-button cool-button-primary"
              disabled={isSaving}
            >
              {isSaving ? "Verifying…" : "Enable two-step verification"}
            </button>
          </div>
        </form>
      ) : verifiedFactorId ? (
        <form className="account-form" onSubmit={disableMfa}>
          <p className="admin-mfa-status" role="status">
            Authenticator verification is enabled for this account.
          </p>
          <label className="account-field">
            <span>Enter a current code to disable</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,8}"
              maxLength={8}
              value={code}
              onChange={(event) => setCode(event.target.value)}
              required
            />
          </label>
          <button
            type="submit"
            className="account-delete-button"
            disabled={isSaving}
          >
            {isSaving ? "Verifying…" : "Disable two-step verification"}
          </button>
        </form>
      ) : (
        <div className="admin-mfa-actions">
          <p className="admin-mfa-status">
            Add an authenticator app as a second step when signing in to admin
            tools.
          </p>
          <button
            type="button"
            className="cool-button cool-button-secondary"
            onClick={beginSetup}
            disabled={isSaving}
          >
            {isSaving ? "Starting setup…" : "Set up authenticator"}
          </button>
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
    </section>
  );
}
