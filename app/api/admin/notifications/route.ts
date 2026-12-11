import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/security/admin-access";
import {
  isSameOriginRequest,
  readBoundedJson,
} from "@/lib/security/request-origin";
import { getPublicationFields } from "@/lib/notifications/publication";
import { notificationInputSchema } from "@/lib/validations/notification";

export async function GET() {
  const access = await getAdminAccess();
  if (!access.isAdmin || !access.client || access.requiresMfa) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const { data: notifications, error } = await access.client
    .from("notifications")
    .select(
      "id, title, message, type, link, target_audience, status, scheduled_for, expires_at, created_at, updated_at, published_at",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    return NextResponse.json(
      { error: "Notification history could not be loaded." },
      { status: 500 },
    );
  }

  const notificationIds = (notifications ?? []).map((item) => item.id);
  const recipients =
    notificationIds.length > 0
      ? await access.client
          .from("notification_recipients")
          .select("notification_id, user_id")
          .in("notification_id", notificationIds)
      : { data: [], error: null };

  if (recipients.error) {
    return NextResponse.json(
      { error: "Notification recipients could not be loaded." },
      { status: 500 },
    );
  }

  const recipientIds = new Map<string, string[]>();
  for (const row of recipients.data ?? []) {
    const list = recipientIds.get(row.notification_id) ?? [];
    list.push(row.user_id);
    recipientIds.set(row.notification_id, list);
  }

  return NextResponse.json({
    notifications: (notifications ?? []).map((item) => ({
      ...item,
      target_user_ids: recipientIds.get(item.id) ?? [],
    })),
  });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const access = await getAdminAccess();
  if (!access.isAdmin || !access.client || !access.user || access.requiresMfa) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const body = await readBoundedJson(request, 32_000);
  if (!body.ok) {
    return NextResponse.json(
      {
        error:
          body.reason === "too_large"
            ? "Notification request is too large."
            : "Enter valid notification details.",
      },
      { status: body.reason === "too_large" ? 413 : 400 },
    );
  }

  const parsed = notificationInputSchema.safeParse(body.value);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the title, message, audience, link, and dates." },
      { status: 400 },
    );
  }

  const input = parsed.data;
  const { data: draft, error: insertError } = await access.client
    .from("notifications")
    .insert({
      title: input.title,
      message: input.message,
      type: input.type,
      link: input.link || null,
      target_audience: input.targetAudience,
      status: "draft",
      scheduled_for: input.scheduledFor,
      expires_at: input.expiresAt,
      created_by: access.user.id,
    })
    .select("id")
    .single();

  if (insertError || !draft) {
    return NextResponse.json(
      { error: "The notification could not be created." },
      { status: 500 },
    );
  }

  if (input.targetAudience === "selected") {
    const { error: recipientsError } = await access.client
      .from("notification_recipients")
      .insert(
        input.targetUserIds.map((userId) => ({
          notification_id: draft.id,
          user_id: userId,
        })),
      );
    if (recipientsError) {
      return NextResponse.json(
        {
          error:
            "Recipients could not be saved. The notice remains an unpublished draft.",
        },
        { status: 500 },
      );
    }
  }

  const publication = getPublicationFields(input.scheduledFor);
  const { error: publishError } = await access.client
    .from("notifications")
    .update(publication)
    .eq("id", draft.id);

  if (publishError) {
    return NextResponse.json(
      { error: "The notice was saved as a draft but could not be published." },
      { status: 500 },
    );
  }

  return NextResponse.json({ id: draft.id }, { status: 201 });
}
