// Server-only notification outbox worker.
// Uses the service-role Supabase client and must never be imported by client components.
// Email delivery uses the same Lovable Gmail connector gateway already used by
// admin-email.server.ts. WhatsApp can optionally be connected through a server-side
// webhook; without one, WhatsApp rows fail visibly instead of being marked sent.

import { supabaseAdmin } from "@/integrations/supabase/client.server";

const GMAIL_GATEWAY_URL =
  "https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/send";

type OutboxRow = {
  id: string;
  booking_id: string | null;
  channel: string;
  template_key: string;
  recipient: string | null;
  payload: Record<string, unknown> | null;
  state: string;
  attempts: number | null;
  next_attempt_at?: string | null;
};

type BookingRow = {
  id: string;
  public_ref: string;
  contact_full_name: string;
  contact_phone: string;
  contact_email: string | null;
  event_type: string;
  event_date: string;
  event_start_time: string | null;
  city: string;
  state: string | null;
  venue_name: string | null;
  venue_address: string | null;
  party_size: number;
  tracking_token: string | null;
};

type SendResult = {
  sent: boolean;
  reason?: string;
  providerId?: string;
};

export type DrainNotificationResult = {
  processed: number;
  sent: number;
  failed: number;
  skipped: number;
};

function base64UrlEncode(input: string): string {
  return btoa(unescape(encodeURIComponent(input)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildRawEmail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): string {
  const boundary = "----=_MeloraNotification_" + Math.random().toString(36).slice(2);

  return [
    `To: ${opts.to}`,
    `Subject: ${opts.subject}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
    "",
    opts.text,
    "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
    "",
    opts.html,
    "",
    `--${boundary}--`,
    "",
  ].join("\r\n");
}

async function sendGmail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SendResult> {
  const lovableKey = process.env.LOVABLE_API_KEY;
  const connectionKey = process.env.GOOGLE_MAIL_API_KEY;

  if (!lovableKey || !connectionKey) {
    return { sent: false, reason: "gmail_connector_not_linked" };
  }

  const raw = base64UrlEncode(buildRawEmail(opts));

  try {
    const res = await fetch(GMAIL_GATEWAY_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": connectionKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[notification-worker] Gmail gateway ${res.status}: ${body}`);
      return { sent: false, reason: `gmail_gateway_${res.status}` };
    }

    const json = await res.json().catch(() => null);
    return {
      sent: true,
      providerId:
        json && typeof json === "object" && "id" in json
          ? String((json as any).id)
          : undefined,
    };
  } catch (error) {
    console.error("[notification-worker] Gmail request failed", error);
    return { sent: false, reason: "gmail_network_error" };
  }
}

function customerRequestTemplate(booking: BookingRow) {
  const ref = booking.public_ref;
  const name = booking.contact_full_name || "there";
  const time = booking.event_start_time ? ` · ${booking.event_start_time}` : "";
  const siteBase = process.env.SITE_URL || "https://melora-luxe.lovable.app";
  const trackUrl = `${siteBase.replace(/\/$/, "")}/track`;

  const subject = `We received your Melora Luxe booking — ${ref}`;

  const text = [
    `Hello ${name},`,
    "",
    "Thank you for choosing Melora Luxe.",
    "Your booking request has been received and is now with our studio team.",
    "",
    `Booking Reference: ${ref}`,
    `Event: ${booking.event_type}`,
    `Date: ${booking.event_date}${time}`,
    `Location: ${booking.city}`,
    "",
    "Please keep your booking reference safe. You can track your request using your booking reference and registered phone number:",
    trackUrl,
    "",
    "— Melora Luxe",
  ].join("\n");

  const html = `<!doctype html>
<html>
  <body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#171310;">
    <div style="max-width:620px;margin:0 auto;padding:28px 16px;">
      <div style="background:#ffffff;border:1px solid #eadfce;padding:34px 30px;">
        <p style="margin:0;color:#b58d52;font-size:11px;letter-spacing:.32em;text-transform:uppercase;">Melora Luxe</p>
        <h1 style="margin:10px 0 10px;font-family:Georgia,serif;font-weight:400;font-size:28px;">Your request is received.</h1>
        <p style="margin:0 0 24px;color:#746b61;font-size:14px;line-height:1.7;">
          Hello ${escapeHtml(name)}, thank you for choosing Melora Luxe. Our studio team will review your request shortly.
        </p>

        <table style="width:100%;border-collapse:collapse;border-top:1px solid #eee4d8;border-bottom:1px solid #eee4d8;">
          <tr><td style="padding:11px 0;color:#9a8d80;font-size:12px;">Booking reference</td><td style="padding:11px 0;text-align:right;font-weight:600;">${escapeHtml(ref)}</td></tr>
          <tr><td style="padding:11px 0;color:#9a8d80;font-size:12px;">Event</td><td style="padding:11px 0;text-align:right;">${escapeHtml(booking.event_type)}</td></tr>
          <tr><td style="padding:11px 0;color:#9a8d80;font-size:12px;">Date</td><td style="padding:11px 0;text-align:right;">${escapeHtml(booking.event_date + time)}</td></tr>
          <tr><td style="padding:11px 0;color:#9a8d80;font-size:12px;">Location</td><td style="padding:11px 0;text-align:right;">${escapeHtml(booking.city)}</td></tr>
        </table>

        <div style="margin-top:26px;text-align:center;">
          <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background:#171310;color:#f7f1e8;padding:13px 24px;text-decoration:none;font-size:11px;letter-spacing:.22em;text-transform:uppercase;">
            Track Booking
          </a>
        </div>

        <p style="margin:24px 0 0;color:#9a8d80;font-size:11px;line-height:1.6;text-align:center;">
          Use your booking reference and registered phone number on the tracking page.
        </p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}

async function adminNewLeadTemplate(booking: BookingRow) {
  const siteBase = process.env.SITE_URL || "https://melora-luxe.lovable.app";
  const bookingUrl = `${siteBase.replace(/\/$/, "")}/admin/bookings/${booking.id}`;

  const { data: serviceRows } = await supabaseAdmin
    .from("booking_services")
    .select("services(name)")
    .eq("booking_id", booking.id);

  const services = (serviceRows ?? [])
    .map((row: any) => row.services?.name)
    .filter(Boolean)
    .join(", ");

  const subject = `New Melora Luxe Booking — ${booking.public_ref}`;

  const text = [
    `New Melora Luxe Booking — ${booking.public_ref}`,
    "",
    `Customer: ${booking.contact_full_name}`,
    `Phone: ${booking.contact_phone}`,
    `Email: ${booking.contact_email || "—"}`,
    `Service: ${services || "—"}`,
    `Event: ${booking.event_type}`,
    `Date: ${booking.event_date}${booking.event_start_time ? ` · ${booking.event_start_time}` : ""}`,
    `Party size: ${booking.party_size}`,
    `City: ${booking.city}`,
    `Venue: ${[booking.venue_name, booking.venue_address].filter(Boolean).join(" — ") || "—"}`,
    "",
    `Open in dashboard: ${bookingUrl}`,
  ].join("\n");

  const row = (label: string, value: unknown) =>
    `<tr><td style="padding:8px 12px;color:#8a8577;font-size:11px;text-transform:uppercase;letter-spacing:.12em;">${escapeHtml(label)}</td><td style="padding:8px 12px;color:#171310;font-size:14px;">${escapeHtml(value || "—")}</td></tr>`;

  const html = `<!doctype html>
<html>
  <body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#171310;">
    <div style="max-width:620px;margin:0 auto;padding:28px 16px;">
      <div style="background:#ffffff;border:1px solid #eadfce;padding:34px 30px;">
        <p style="margin:0;color:#b58d52;font-size:11px;letter-spacing:.32em;text-transform:uppercase;">Melora Luxe · Studio</p>
        <h1 style="margin:10px 0 6px;font-family:Georgia,serif;font-weight:400;font-size:28px;">New booking received</h1>
        <p style="margin:0 0 22px;color:#746b61;font-size:13px;">Reference <strong style="color:#171310;">${escapeHtml(booking.public_ref)}</strong></p>

        <table style="width:100%;border-collapse:collapse;border-top:1px solid #eee4d8;">
          ${row("Customer", booking.contact_full_name)}
          ${row("Phone / WhatsApp", booking.contact_phone)}
          ${row("Email", booking.contact_email)}
          ${row("Service", services)}
          ${row("Event type", booking.event_type)}
          ${row("Date", booking.event_date + (booking.event_start_time ? ` · ${booking.event_start_time}` : ""))}
          ${row("Party size", booking.party_size)}
          ${row("City", booking.city)}
          ${row("Venue", [booking.venue_name, booking.venue_address].filter(Boolean).join(" — "))}
          ${row("Status", "NEW LEAD")}
        </table>

        <div style="margin-top:26px;text-align:center;">
          <a href="${escapeHtml(bookingUrl)}" style="display:inline-block;background:#171310;color:#f7f1e8;padding:13px 24px;text-decoration:none;font-size:11px;letter-spacing:.22em;text-transform:uppercase;">
            Open Booking
          </a>
        </div>
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}

function whatsappMessage(row: OutboxRow, booking: BookingRow): string {
  if (row.template_key === "customer.request_received") {
    return [
      `Hello ${booking.contact_full_name || "there"},`,
      "",
      "Thank you for choosing Melora Luxe.",
      `Your booking request ${booking.public_ref} has been received.`,
      `Event: ${booking.event_type}`,
      `Date: ${booking.event_date}${booking.event_start_time ? ` at ${booking.event_start_time}` : ""}`,
      "",
      "Our studio team will review it shortly.",
      "— Melora Luxe",
    ].join("\n");
  }

  const payloadMessage =
    row.payload && typeof row.payload.message === "string"
      ? row.payload.message
      : null;

  return (
    payloadMessage ||
    `Melora Luxe booking update for ${booking.public_ref}. Please contact the studio for details.`
  );
}

async function sendWhatsAppWebhook(
  row: OutboxRow,
  booking: BookingRow,
): Promise<SendResult> {
  // Provider-agnostic server webhook.
  // Connect this to your approved WhatsApp Business provider / automation endpoint.
  const url = process.env.WHATSAPP_WEBHOOK_URL;
  const token = process.env.WHATSAPP_WEBHOOK_TOKEN;

  if (!url) {
    return { sent: false, reason: "whatsapp_provider_not_configured" };
  }

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        to: row.recipient,
        message: whatsappMessage(row, booking),
        template_key: row.template_key,
        booking_id: booking.id,
        public_ref: booking.public_ref,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[notification-worker] WhatsApp webhook ${res.status}: ${body}`);
      return { sent: false, reason: `whatsapp_webhook_${res.status}` };
    }

    const json = await res.json().catch(() => null);
    return {
      sent: true,
      providerId:
        json && typeof json === "object" && "id" in json
          ? String((json as any).id)
          : undefined,
    };
  } catch (error) {
    console.error("[notification-worker] WhatsApp webhook failed", error);
    return { sent: false, reason: "whatsapp_network_error" };
  }
}

async function loadBooking(bookingId: string): Promise<BookingRow | null> {
  const { data, error } = await supabaseAdmin
    .from("booking_requests")
    .select(
      "id,public_ref,contact_full_name,contact_phone,contact_email,event_type,event_date,event_start_time,city,state,venue_name,venue_address,party_size,tracking_token",
    )
    .eq("id", bookingId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as BookingRow | null) ?? null;
}

async function dispatch(row: OutboxRow): Promise<SendResult> {
  if (!row.booking_id) {
    return { sent: false, reason: "missing_booking_id" };
  }

  if (!row.recipient || !row.recipient.trim()) {
    return { sent: false, reason: "missing_recipient" };
  }

  const booking = await loadBooking(row.booking_id);
  if (!booking) {
    return { sent: false, reason: "booking_not_found" };
  }

  if (row.channel === "email") {
    if (row.template_key === "customer.request_received") {
      return sendGmail({
        to: row.recipient,
        ...customerRequestTemplate(booking),
      });
    }

    if (row.template_key === "admin.new_lead") {
      const template = await adminNewLeadTemplate(booking);
      return sendGmail({
        to: row.recipient,
        ...template,
      });
    }

    return { sent: false, reason: `unsupported_email_template:${row.template_key}` };
  }

  if (row.channel === "whatsapp") {
    return sendWhatsAppWebhook(row, booking);
  }

  return { sent: false, reason: `unsupported_channel:${row.channel}` };
}

function nextAttemptAt(attempts: number): string {
  const delays = [5, 15, 60, 360];
  const minutes = delays[Math.min(Math.max(attempts - 1, 0), delays.length - 1)];
  return new Date(Date.now() + minutes * 60_000).toISOString();
}

async function writeLog(
  row: OutboxRow,
  event: "sent" | "failed",
  result: SendResult,
) {
  try {
    await supabaseAdmin.from("notification_logs").insert({
      booking_id: row.booking_id,
      channel: row.channel,
      event,
      detail: {
        notification_id: row.id,
        template_key: row.template_key,
        recipient: row.recipient,
        reason: result.reason ?? null,
        provider_id: result.providerId ?? null,
      },
    } as never);
  } catch (error) {
    console.warn("[notification-worker] Could not write notification log", error);
  }
}

async function processRow(row: OutboxRow): Promise<"sent" | "failed" | "skipped"> {
  const attempts = Number(row.attempts ?? 0) + 1;

  // Claim only rows that are still queued. This reduces accidental double-send
  // when two requests try to drain the same outbox at once.
  const { data: claimed, error: claimError } = await supabaseAdmin
    .from("notification_outbox")
    .update({
      state: "sending",
      attempts,
      last_error: null,
    } as never)
    .eq("id", row.id)
    .eq("state", "queued")
    .select("id")
    .maybeSingle();

  if (claimError) {
    console.error("[notification-worker] Could not claim row", row.id, claimError);
    return "failed";
  }

  if (!claimed) {
    return "skipped";
  }

  let result: SendResult;
  try {
    result = await dispatch(row);
  } catch (error) {
    result = {
      sent: false,
      reason: error instanceof Error ? error.message : "dispatch_exception",
    };
  }

  if (result.sent) {
    const { error } = await supabaseAdmin
      .from("notification_outbox")
      .update({
        state: "sent",
        last_error: null,
        next_attempt_at: null,
      } as never)
      .eq("id", row.id);

    if (error) {
      console.error("[notification-worker] Could not mark sent", row.id, error);
    }

    await writeLog(row, "sent", result);
    return "sent";
  }

  const reason = result.reason || "send_failed";

  const { error } = await supabaseAdmin
    .from("notification_outbox")
    .update({
      state: "failed",
      last_error: reason,
      next_attempt_at: nextAttemptAt(attempts),
    } as never)
    .eq("id", row.id);

  if (error) {
    console.error("[notification-worker] Could not mark failed", row.id, error);
  }

  await writeLog(row, "failed", result);
  return "failed";
}

export async function drainNotificationOutbox(options?: {
  bookingId?: string;
  notificationId?: string;
  limit?: number;
}): Promise<DrainNotificationResult> {
  const limit = Math.min(Math.max(options?.limit ?? 20, 1), 100);

  let query = supabaseAdmin
    .from("notification_outbox")
    .select(
      "id,booking_id,channel,template_key,recipient,payload,state,attempts,next_attempt_at",
    )
    .eq("state", "queued")
    .order("created_at", { ascending: true })
    .limit(limit);

  if (options?.bookingId) {
    query = query.eq("booking_id", options.bookingId);
  }

  if (options?.notificationId) {
    query = query.eq("id", options.notificationId);
  }

  const { data: rows, error } = await query;
  if (error) throw new Error(error.message);

  const result: DrainNotificationResult = {
    processed: 0,
    sent: 0,
    failed: 0,
    skipped: 0,
  };

  for (const row of (rows ?? []) as OutboxRow[]) {
    const outcome = await processRow(row);
    result.processed += 1;
    result[outcome] += 1;
  }

  return result;
}

export async function processNotificationById(
  notificationId: string,
): Promise<DrainNotificationResult> {
  return drainNotificationOutbox({ notificationId, limit: 1 });
}
