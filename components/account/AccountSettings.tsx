"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  LockKeyhole,
  Trash2,
  UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AdminMfaSettings } from "@/components/account/AdminMfaSettings";
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  isStrongPassword,
  type NotificationPreferences,
  type UserProfile,
} from "@/lib/supabase/profile";

type AccountSettingsProps = {
  userId: string;
  email: string;
  initialProfile: UserProfile | null;
  profileError: boolean;
  passwordResetMode: boolean;
};

function requestErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  if (message.includes("rate limit") || message.includes("too many requests")) {
    return "Too many attempts. Wait a little while, then try again.";
  }
  if (message.includes("email")) {
    return "The email could not be changed. Check that it is valid and has not already been used.";
  }
  return "We could not save that change. Check your connection and try again.";
}

export function AccountSettings({
  userId,
  email,
  initialProfile,
  profileError,
  passwordResetMode,
}: AccountSettingsProps) {
  const [displayName, setDisplayName] = useState(
    initialProfile?.display_name ?? "",
  );
  const [newEmail, setNewEmail] = useState(email);
  const [newPassword, setNewPassword] = useState("");
  const [preferences, setPreferences] = useState<NotificationPreferences>(
    initialProfile?.notification_preferences ??
      DEFAULT_NOTIFICATION_PREFERENCES,
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingEmail, setIsSavingEmail] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [isSavingPreferences, setIsSavingPreferences] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;

    if (deleteDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!deleteDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [deleteDialogOpen]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const cleanName = displayName.trim();
    if (!cleanName || cleanName.length > 80) {
      setError("Enter a display name between 1 and 80 characters.");
      return;
    }

    setIsSavingProfile(true);
    try {
      const { error: updateError } = await createClient()
        .from("profiles")
        .update({ display_name: cleanName })
        .eq("id", userId);
      if (updateError) throw updateError;
      setDisplayName(cleanName);
      setNotice("Your display name has been updated.");
    } catch (saveError) {
      setError(requestErrorMessage(saveError));
    } finally {
      setIsSavingProfile(false);
    }
  }

  async function savePreferences(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSavingPreferences(true);
    try {
      const { error: updateError } = await createClient()
        .from("profiles")
        .update({ notification_preferences: preferences })
        .eq("id", userId);
      if (updateError) throw updateError;
      setNotice("Your notification preferences have been saved.");
    } catch (saveError) {
      setError(requestErrorMessage(saveError));
    } finally {
      setIsSavingPreferences(false);
    }
  }

  async function changeEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (
      !newEmail.trim() ||
      newEmail.trim().toLowerCase() === email.toLowerCase()
    ) {
      setError("Enter a different valid email address.");
      return;
    }

    setIsSavingEmail(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({
        email: newEmail.trim().toLowerCase(),
      });
      if (updateError) throw updateError;
      setNotice(
        "Check the confirmation message sent to your new email address. Your email changes after confirmation.",
      );
    } catch (saveError) {
      setError(requestErrorMessage(saveError));
    } finally {
      setIsSavingEmail(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!isStrongPassword(newPassword)) {
      setError(
        "Use at least 12 characters with uppercase, lowercase, a number, and a symbol.",
      );
      return;
    }

    setIsSavingPassword(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({
        password: newPassword,
      });
      if (updateError) throw updateError;
      setNewPassword("");
      setNotice("Your password has been changed.");
      if (passwordResetMode) {
        window.location.assign("/account");
      }
    } catch (saveError) {
      setError(requestErrorMessage(saveError));
    } finally {
      setIsSavingPassword(false);
    }
  }

  async function deleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (deleteConfirmation.trim().toLowerCase() !== email.toLowerCase()) {
      setError("Enter your account email exactly to confirm deletion.");
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmEmail: deleteConfirmation }),
      });
      const result = (await response.json()) as {
        error?: string;
        deleted?: boolean;
      };
      if (!response.ok || !result.deleted) {
        throw new Error(
          result.error ?? "Account deletion could not be completed.",
        );
      }
      window.location.assign("/account?deleted=true");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Account deletion could not be completed.",
      );
      setIsDeleting(false);
    }
  }

  async function signOut() {
    setError("");
    const { error: signOutError } = await createClient().auth.signOut();
    if (signOutError) {
      setError(requestErrorMessage(signOutError));
      return;
    }
    window.location.assign("/account");
  }

  function togglePreference(key: keyof NotificationPreferences) {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  }

  return (
    <div className="account-settings-layout">
      <section className="account-card account-settings-card">
        <Link href="/account" className="account-back-link">
          <ArrowLeft size={15} /> My Account
        </Link>
        <div className="account-section-heading">
          <span className="account-icon">
            <UserRound size={20} />
          </span>
          <div>
            <h2>Profile</h2>
            <p>
              Signed in as <strong>{email}</strong>
            </p>
          </div>
        </div>
        {profileError && (
          <p className="account-error" role="alert">
            Your profile could not be loaded. Apply the profiles migration, then
            sign in again.
          </p>
        )}
        <form className="account-form" onSubmit={saveProfile}>
          <div className="account-field">
            <label htmlFor="settings-display-name">Display name</label>
            <input
              id="settings-display-name"
              autoComplete="name"
              maxLength={80}
              required
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </div>
          <button
            className="cool-button cool-button-primary account-submit"
            type="submit"
            disabled={isSavingProfile || profileError}
          >
            {isSavingProfile ? "Saving…" : "Save profile"}
          </button>
        </form>

        <div className="account-divider" />
        <div className="account-section-heading">
          <span className="account-icon">
            <LockKeyhole size={20} />
          </span>
          <div>
            <h2>Sign-in security</h2>
            <p>Changes are handled securely by Supabase Auth.</p>
          </div>
        </div>
        {initialProfile?.role === "admin" && <AdminMfaSettings />}
        <form className="account-form" onSubmit={changeEmail}>
          <div className="account-field">
            <label htmlFor="settings-email">Change email</label>
            <input
              id="settings-email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
            />
            <small>
              We’ll ask you to confirm the new address before applying the
              change.
            </small>
          </div>
          <button
            className="cool-button cool-button-secondary account-submit"
            type="submit"
            disabled={isSavingEmail}
          >
            {isSavingEmail ? "Sending confirmation…" : "Update email"}
          </button>
        </form>
        <form
          className="account-form account-form-spaced"
          onSubmit={changePassword}
        >
          <div className="account-field">
            <label htmlFor="settings-password">
              {passwordResetMode ? "Choose a new password" : "Change password"}
            </label>
            <input
              id="settings-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
            <small>
              At least 12 characters with uppercase, lowercase, a number, and a
              symbol.
            </small>
          </div>
          <button
            className="cool-button cool-button-secondary account-submit"
            type="submit"
            disabled={isSavingPassword}
          >
            {isSavingPassword ? "Updating…" : "Update password"}
          </button>
        </form>

        <div className="account-divider" />
        <div className="account-section-heading">
          <span className="account-icon">
            <Bell size={20} />
          </span>
          <div>
            <h2>Notification preferences</h2>
            <p>Choose which account updates you receive.</p>
          </div>
        </div>
        <form className="account-form" onSubmit={savePreferences}>
          <div className="account-preferences">
            <label>
              <input
                type="checkbox"
                checked={preferences.product_updates}
                onChange={() => togglePreference("product_updates")}
              />{" "}
              Product updates
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.service_updates}
                onChange={() => togglePreference("service_updates")}
              />{" "}
              Service updates
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.promotions}
                onChange={() => togglePreference("promotions")}
              />{" "}
              Offers and promotions
            </label>
          </div>
          <button
            className="cool-button cool-button-primary account-submit"
            type="submit"
            disabled={isSavingPreferences || profileError}
          >
            {isSavingPreferences ? "Saving…" : "Save preferences"}
          </button>
        </form>

        {notice && (
          <p className="account-success" role="status">
            <CheckCircle2 size={15} /> {notice}
          </p>
        )}
        {error && (
          <p className="account-error" role="alert">
            {error}
          </p>
        )}

        <div className="account-divider" />
        <div className="account-danger-zone">
          <div>
            <h2>Delete account</h2>
            <p>This permanently removes your CoolCycle account and profile.</p>
          </div>
          <button
            className="account-delete-button"
            type="button"
            onClick={() => {
              setDeleteDialogOpen(true);
              setError("");
            }}
          >
            <Trash2 size={15} /> Delete account
          </button>
        </div>
        <button className="account-text-button" type="button" onClick={signOut}>
          Sign out
        </button>
      </section>

      <dialog
        ref={deleteDialogRef}
        className="account-dialog"
        aria-labelledby="delete-account-title"
        onCancel={(event) => {
          event.preventDefault();
          setDeleteDialogOpen(false);
        }}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <h2 id="delete-account-title">Permanently delete your account?</h2>
        <p>
          This action cannot be undone. Enter <strong>{email}</strong> to
          confirm.
        </p>
        <form className="account-form" onSubmit={deleteAccount}>
          <div className="account-field">
            <label htmlFor="delete-account-email">Account email</label>
            <input
              id="delete-account-email"
              type="email"
              autoComplete="off"
              autoFocus
              required
              value={deleteConfirmation}
              onChange={(event) => setDeleteConfirmation(event.target.value)}
            />
          </div>
          {error && (
            <p className="account-error" role="alert">
              {error}
            </p>
          )}
          <div className="account-dialog-actions">
            <button
              className="cool-button cool-button-secondary"
              type="button"
              onClick={() => {
                setDeleteDialogOpen(false);
                setDeleteConfirmation("");
              }}
              disabled={isDeleting}
            >
              Cancel
            </button>
            <button
              className="account-delete-button"
              type="submit"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting…" : "Permanently delete"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
