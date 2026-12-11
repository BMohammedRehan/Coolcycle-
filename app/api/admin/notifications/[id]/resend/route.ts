import { NextResponse } from "next/server";
import { getAdminAccess } from "@/lib/security/admin-access";
import { isSameOriginRequest } from "@/lib/security/request-origin";

type ResendRouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: Request, context: ResendRouteContext) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const access = await getAdminAccess();
  if (!access.isAdmin || !access.client || !access.user || access.requiresMfa) {
    return NextResponse.json({ error: "Access denied." }, { status: 403 });
  }

  const { id } = await context.params;
  const { data: original, error: loadError } = await access.client
    .from("notifications")
    .select("title, message, type, link, target_audience")
    .eq("id", id)
    .maybeSingle();

  if (loadError || !original) {
    return NextResponse.json(
      { error: "The notification could not be resent." },
      { status: 404 },
    );
  }

  const { data: originalRecipients, error: recipientsLoadError } =
    original.target_audience === "selected"
      ? await access.client
          .from("notification_recipients")
          .select("user_id")
          .eq("notification_id", id)
      : { data: [], error: null };

  if (recipientsLoadError) {
    return NextResponse.json(
      { error: "The notification could not be resent." },
      { status: 500 },
    );
  }

  const { data: draft, error: insertError } = await access.client
    .from("notifications")
    .insert({
      ...original,
      status: "draft",
      scheduled_for: null,
      expires_at: null,
      published_at: null,
      created_by: access.user.id,
    })
    .select("id")
    .single();

  if (insertError || !draft) {
    return NextResponse.json(
      { error: "The notification could not be resent." },
      { status: 500 },
    );
  }

  if (original.target_audience === "selected") {
    const { error: recipientError } = await access.client
      .from("notification_recipients")
      .insert(
        (originalRecipients ?? []).map((recipient) => ({
          notification_id: draft.id,
          user_id: recipient.user_id,
        })),
      );
    if (recipientError) {
      return NextResponse.json(
        {
          error:
            "The resend was saved as a draft because recipients could not be copied.",
        },
        { status: 500 },
      );
    }
  }

  const { error: publishError } = await access.client
    .from("notifications")
    .update({ status: "published", published_at: new Date().toISOString() })
    .eq("id", draft.id);

  if (publishError) {
    return NextResponse.json(
      { error: "The resend was saved as a draft but could not be published." },
      { status: 500 },
    );
  }

  return NextResponse.json({ id: draft.id }, { status: 201 });
}
