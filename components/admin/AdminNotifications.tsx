"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  BellRing,
  CalendarClock,
  Check,
  Pencil,
  RefreshCw,
  Send,
  Trash2,
  Users,
} from "lucide-react";

type Audience = "all" | "selected";
type NoticeType = "info" | "offer" | "alert";

type NotificationRecord = {
  id: string;
  title: string;
  message: string;
  type: NoticeType;
  link: string | null;
  target_audience: Audience;
  target_user_ids: string[];
  status: "draft" | "scheduled" | "published";
  scheduled_for: string | null;
  expires_at: string | null;
  created_at: string;
  published_at: string | null;
};

type TargetUser = {
  id: string;
  email: string;
  displayName: string;
};

const emptyForm = {
  title: "",
  message: "",
  type: "info" as NoticeType,
  link: "",
  targetAudience: "all" as Audience,
  targetUserIds: [] as string[],
  scheduledFor: "",
  expiresAt: "",
};

function localDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

function isoDateTime(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function readableDate(value: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AdminNotifications() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [users, setUsers] = useState<TargetUser[]>([]);
  const [usersTruncated, setUsersTruncated] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      setIsLoading(true);
      try {
        const response = await fetch("/api/admin/notifications", {
          cache: "no-store",
        });
        const result = (await response.json()) as {
          notifications?: NotificationRecord[];
          error?: string;
        };
        if (!response.ok) throw new Error(result.error ?? "Access denied.");
        if (active) setNotifications(result.notifications ?? []);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Notification history could not be loaded.",
          );
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadNotifications();
    return () => {
      active = false;
    };
  }, [refreshCount]);

  async function loadUsers() {
    setIsLoadingUsers(true);
    setError("");
    try {
      const response = await fetch("/api/admin/users", { cache: "no-store" });
      const result = (await response.json()) as {
        users?: TargetUser[];
        truncated?: boolean;
        error?: string;
      };
      if (!response.ok)
        throw new Error(result.error ?? "The user list could not be loaded.");
      setUsers(result.users ?? []);
      setUsersTruncated(Boolean(result.truncated));
      if (result.users?.length === 0) {
        setError("There are no confirmed accounts available to target yet.");
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "The user list could not be loaded.",
      );
    } finally {
      setIsLoadingUsers(false);
    }
  }

  function editNotification(item: NotificationRecord) {
    setEditingId(item.id);
    setError("");
    setNotice("");
    setForm({
      title: item.title,
      message: item.message,
      type: item.type,
      link: item.link ?? "",
      targetAudience: item.target_audience,
      targetUserIds: item.target_user_ids,
      scheduledFor: localDateTime(item.scheduled_for),
      expiresAt: localDateTime(item.expires_at),
    });
    if (item.target_audience === "selected" && users.length === 0) {
      void loadUsers();
    }
    document.getElementById("notification-editor")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setNotice("");
  }

  async function saveNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const response = await fetch(
        editingId
          ? `/api/admin/notifications/${editingId}`
          : "/api/admin/notifications",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            link: form.link.trim(),
            scheduledFor: isoDateTime(form.scheduledFor),
            expiresAt: isoDateTime(form.expiresAt),
          }),
        },
      );
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(result.error ?? "The notification could not be saved.");
      setNotice(editingId ? "Notification updated." : "Notification created.");
      setEditingId(null);
      setForm(emptyForm);
      setRefreshCount((count) => count + 1);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "The notification could not be saved.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteNotification(id: string) {
    if (!window.confirm("Delete this notification and its recipient records?"))
      return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/notifications/${id}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(
          result.error ?? "The notification could not be deleted.",
        );
      setNotice("Notification deleted.");
      if (editingId === id) cancelEdit();
      setRefreshCount((count) => count + 1);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "The notification could not be deleted.",
      );
    }
  }

  async function resendNotification(id: string) {
    if (
      !window.confirm(
        "Send a fresh, non-expiring copy to the original audience now?",
      )
    )
      return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/notifications/${id}/resend`, {
        method: "POST",
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok)
        throw new Error(
          result.error ?? "The notification could not be resent.",
        );
      setNotice("A fresh copy was sent to the original audience.");
      setRefreshCount((count) => count + 1);
    } catch (resendError) {
      setError(
        resendError instanceof Error
          ? resendError.message
          : "The notification could not be resent.",
      );
    }
  }

  return (
    <div className="admin-page admin-notifications-page">
      <div className="admin-page-inner">
        <div className="admin-page-heading">
          <div>
            <div className="eyebrow">Admin workspace</div>
            <h1>Website notifications</h1>
            <p>Compose, schedule, and manage messages for CoolCycle users.</p>
          </div>
          <button
            className="cool-button cool-button-secondary"
            type="button"
            onClick={() => setRefreshCount((count) => count + 1)}
            disabled={isLoading}
          >
            <RefreshCw size={15} /> Refresh history
          </button>
        </div>

        {error && (
          <p className="admin-notification-alert" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="admin-notification-success" role="status">
            {notice}
          </p>
        )}

        <section
          className="admin-notification-editor admin-panel"
          id="notification-editor"
        >
          <div className="panel-header">
            <div>
              <div className="eyebrow">
                {editingId ? "Edit notice" : "New notice"}
              </div>
              <h2>
                {editingId ? "Update notification" : "Compose a notification"}
              </h2>
            </div>
            <BellRing size={20} aria-hidden="true" />
          </div>

          <form className="admin-notification-form" onSubmit={saveNotification}>
            <div className="admin-notification-form-grid">
              <label>
                <span>Title</span>
                <input
                  value={form.title}
                  maxLength={120}
                  required
                  onChange={(event) =>
                    setForm({ ...form, title: event.target.value })
                  }
                />
              </label>
              <label>
                <span>Type</span>
                <select
                  value={form.type}
                  onChange={(event) =>
                    setForm({ ...form, type: event.target.value as NoticeType })
                  }
                >
                  <option value="info">Info</option>
                  <option value="offer">Offer</option>
                  <option value="alert">Alert</option>
                </select>
              </label>
            </div>

            <label>
              <span>Message</span>
              <textarea
                value={form.message}
                maxLength={5000}
                required
                rows={5}
                onChange={(event) =>
                  setForm({ ...form, message: event.target.value })
                }
              />
            </label>

            <div className="admin-notification-form-grid">
              <label>
                <span>Optional link</span>
                <input
                  type="text"
                  maxLength={2048}
                  placeholder="/shop or https://example.com"
                  value={form.link}
                  onChange={(event) =>
                    setForm({ ...form, link: event.target.value })
                  }
                />
              </label>
              <label>
                <span>Target audience</span>
                <select
                  value={form.targetAudience}
                  onChange={(event) => {
                    const targetAudience = event.target.value as Audience;
                    setForm({
                      ...form,
                      targetAudience,
                      targetUserIds:
                        targetAudience === "all" ? [] : form.targetUserIds,
                    });
                    if (targetAudience === "selected" && users.length === 0) {
                      void loadUsers();
                    }
                  }}
                >
                  <option value="all">All users</option>
                  <option value="selected">Selected users</option>
                </select>
              </label>
            </div>

            {form.targetAudience === "selected" && (
              <label>
                <span>
                  <Users size={14} /> Select confirmed user accounts
                </span>
                {isLoadingUsers ? (
                  <span className="admin-notification-muted">
                    Loading users…
                  </span>
                ) : (
                  <select
                    multiple
                    size={Math.min(Math.max(users.length, 3), 8)}
                    value={form.targetUserIds}
                    onChange={(event) => {
                      const selected = Array.from(
                        event.target.selectedOptions,
                        (option) => option.value,
                      );
                      if (selected.length > 200) {
                        setError(
                          "Select no more than 200 accounts per notification.",
                        );
                        return;
                      }
                      setError("");
                      setForm({ ...form, targetUserIds: selected });
                    }}
                  >
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.displayName} — {user.email}
                      </option>
                    ))}
                  </select>
                )}
                <small>
                  Select up to 200 users. Use Ctrl or Command to choose multiple
                  accounts.
                  {usersTruncated &&
                    " Only the first 1,000 confirmed accounts are listed."}
                </small>
              </label>
            )}

            <div className="admin-notification-form-grid">
              <label>
                <span>
                  <CalendarClock size={14} /> Schedule (optional)
                </span>
                <input
                  type="datetime-local"
                  value={form.scheduledFor}
                  onChange={(event) =>
                    setForm({ ...form, scheduledFor: event.target.value })
                  }
                />
              </label>
              <label>
                <span>Expiry (optional)</span>
                <input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(event) =>
                    setForm({ ...form, expiresAt: event.target.value })
                  }
                />
              </label>
            </div>

            <div className="admin-notification-form-actions">
              {editingId && (
                <button
                  className="cool-button cool-button-secondary"
                  type="button"
                  onClick={cancelEdit}
                >
                  Cancel edit
                </button>
              )}
              <button
                className="cool-button cool-button-primary"
                type="submit"
                disabled={isSaving}
              >
                {isSaving
                  ? "Saving…"
                  : editingId
                    ? "Save changes"
                    : "Send notification"}
                {isSaving ? (
                  <Check size={16} />
                ) : editingId ? (
                  <Pencil size={16} />
                ) : (
                  <Send size={16} />
                )}
              </button>
            </div>
          </form>
        </section>

        <section className="admin-notification-history">
          <div className="panel-header">
            <div>
              <div className="eyebrow">Delivery history</div>
              <h2>Recent notifications</h2>
            </div>
            <span className="admin-notification-count">
              {notifications.length}
            </span>
          </div>

          {isLoading ? (
            <div className="admin-notification-empty" role="status">
              Loading notification history…
            </div>
          ) : notifications.length === 0 ? (
            <div className="admin-notification-empty">
              No notifications yet. Create one above.
            </div>
          ) : (
            <div className="admin-notification-list">
              {notifications.map((item) => (
                <article
                  className="admin-notification-item admin-panel"
                  key={item.id}
                >
                  <div className="admin-notification-item-top">
                    <span className={`admin-notification-type ${item.type}`}>
                      {item.type}
                    </span>
                    <span
                      className={`admin-notification-status ${item.status}`}
                    >
                      {item.status}
                    </span>
                    <time dateTime={item.created_at}>
                      {readableDate(item.created_at)}
                    </time>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.message}</p>
                  <div className="admin-notification-item-meta">
                    <span>
                      <Users size={14} />{" "}
                      {item.target_audience === "all"
                        ? "All users"
                        : `${item.target_user_ids.length} selected user(s)`}
                    </span>
                    {item.status === "scheduled" && (
                      <span>
                        <CalendarClock size={14} />{" "}
                        {readableDate(item.scheduled_for)}
                      </span>
                    )}
                    {item.expires_at && (
                      <span>Expires {readableDate(item.expires_at)}</span>
                    )}
                    {item.link && (
                      <span className="admin-notification-link">
                        {item.link}
                      </span>
                    )}
                  </div>
                  <div className="admin-notification-item-actions">
                    <button
                      type="button"
                      onClick={() => editNotification(item)}
                      aria-label={`Edit ${item.title}`}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void resendNotification(item.id)}
                      aria-label={`Resend ${item.title}`}
                    >
                      <RefreshCw size={14} /> Resend
                    </button>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => void deleteNotification(item.id)}
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
