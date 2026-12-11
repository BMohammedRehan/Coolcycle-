import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/security/admin-access";
import {
  isSameOriginRequest,
  readBoundedJson,
} from "@/lib/security/request-origin";
import { getPublicationFields } from "@/lib/notifications/publication";
import { notificationInputSchema } from "@/lib/validations/notification";

type NotificationRouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: Request,
  context: NotificationRouteContext,
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const access = await getAdminAccess();
  if (!access.isAdmin || !access.client || access.requiresMfa) {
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

  const { id } = await context.params;
  const input = parsed.data;
  const { data: updated, error: updateError } = await access.client
    .from("notifications")
    .update({
      title: input.title,
      message: input.message,
      type: input.type,
      link: input.link || null,
      target_audience: input.targetAudience,
      status: "draft",
      scheduled_for: input.scheduledFor,
      expires_at: input.expiresAt,
    })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: "The notification could not be updated." },
      { status: 404 },
    );
  }

  const { error: removeError } = await access.client
    .from("notification_recipients")
    .delete()
    .eq("notification_id", id);
  if (removeError) {
    return NextResponse.json(
      {
        error:
          "Recipients could not be replaced. The notice remains an unpublished draft.",
      },
      { status: 500 },
    );
  }

  if (input.targetAudience === "selected") {
    const { error: recipientsError } = await access.client
      .from("notification_recipients")
      .insert(
        input.targetUserIds.map((userId) => ({
          notification_id: id,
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
    .eq("id", id);

  if (publishError) {
    return NextResponse.json(
      { error: "The notice was saved as a draft but could not be published." },
      { status: 500 },
    );
  }

  return NextResponse.json({ updated: true });
}

export async function DELETE(
  request: Request,
  context: NotificationRouteContext,
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const access = await getAdminAccess();
  if (!access.isAdmin || !access.client || access.requiresMfa) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const { id } = await context.params;
  const { data: deleted, error } = await access.client
    .from("notifications")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error || !deleted) {
    return NextResponse.json(
      { error: "The notification could not be deleted." },
      { status: error ? 500 : 404 },
    );
  }

  return NextResponse.json({ deleted: true });
}
