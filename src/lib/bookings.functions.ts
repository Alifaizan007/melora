import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const SERVICE_SLUGS = ["bridal", "party", "hd", "airbrush", "makeover"] as const;

// Use the business timezone instead of the server timezone.
// ISO YYYY-MM-DD strings can be compared safely lexicographically.
function getTodayInIndiaISO() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;

  if (!year || !month || !day) {
    throw new Error("Could not determine the current date.");
  }

  return `${year}-${month}-${day}`;
}

const bookingInputSchema = z.object({
  // occasion
  service_slugs: z.array(z.enum(SERVICE_SLUGS)).min(1, "Choose at least one service").max(5),
  event_type: z.string().trim().min(2).max(80),
  event_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date")
    .refine(
      (s) => s >= getTodayInIndiaISO(),
      "Event date cannot be in the past"
    ),
  event_start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional().or(z.literal("")),
  ready_by_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/).optional().or(z.literal("")),
  party_size: z.number().int().min(1).max(200).default(1),

  // location
  location_type: z.enum(["studio", "client_venue"]),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().max(80).optional().or(z.literal("")),
  venue_name: z.string().trim().max(160).optional().or(z.literal("")),
  venue_address: z.string().trim().max(400).optional().or(z.literal("")),
  is_outstation: z.boolean().default(false),

  // contact
  contact_full_name: z.string().trim().min(2).max(120),
  contact_phone: z
    .string()
    .trim()
    .min(6)
    .max(20)
    .regex(/^[+\d\s\-()]{6,20}$/, "Enter a valid phone number"),
  contact_email: z.string().trim().email().max(200).optional().or(z.literal("")),
  contact_instagram: z.string().trim().max(60).optional().or(z.literal("")),
  preferred_contact: z.enum(["whatsapp", "phone", "email"]).default("whatsapp"),

  // details
  look_notes: z.string().trim().max(1200).optional().or(z.literal("")),
  outfit_palette: z.string().trim().max(200).optional().or(z.literal("")),
  special_requirements: z.string().trim().max(600).optional().or(z.literal("")),
  reference_paths: z.array(z.string().max(400)).max(5).default([]),

  // consent
  consent_privacy: z.literal(true, { message: "Please accept the privacy policy" }),
  consent_updates: z.boolean().default(false),

  // safety
  hp_field: z.string().max(0).optional().or(z.literal("")), // honeypot: must be empty
  client_idempotency_key: z.string().min(8).max(80).optional(),
});

export type BookingInput = z.infer<typeof bookingInputSchema>;

export const submitBookingRequest = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => bookingInputSchema.parse(raw))
  .handler(async ({ data }) => {
    if (data.hp_field && data.hp_field.length > 0) {
      // Honeypot tripped — pretend success.
      return { ok: true as const, public_ref: "ML-BLOCKED", tracking_token: "" };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Simple rate limit: reject if same phone submitted within last 30 seconds
    const { data: recent } = await supabaseAdmin
      .from("booking_requests")
      .select("id, created_at")
      .eq("contact_phone", data.contact_phone)
      .gt("created_at", new Date(Date.now() - 30_000).toISOString())
      .limit(1);
    if (recent && recent.length > 0) {
      throw new Error("Please wait a moment before resubmitting.");
    }

    const payload = {
      event_type: data.event_type,
      event_date: data.event_date,
      event_start_time: data.event_start_time || null,
      ready_by_time: data.ready_by_time || null,
      party_size: data.party_size,
      location_type: data.location_type,
      city: data.city,
      state: data.state || null,
      venue_name: data.venue_name || null,
      venue_address: data.venue_address || null,
      is_outstation: data.is_outstation,
      contact_full_name: data.contact_full_name,
      contact_phone: data.contact_phone,
      contact_email: data.contact_email || null,
      contact_instagram: data.contact_instagram || null,
      preferred_contact: data.preferred_contact,
      look_notes: data.look_notes || null,
      outfit_palette: data.outfit_palette || null,
      special_requirements: data.special_requirements || null,
      reference_paths: data.reference_paths ?? [],
      consent_privacy: data.consent_privacy,
      consent_updates: data.consent_updates,
      service_slugs: data.service_slugs,
      source: "web",
    };

    const { data: rows, error } = await supabaseAdmin.rpc("create_booking_request", {
      _payload: payload,
    });
    if (error) {
      console.error("create_booking_request failed", error);
      throw new Error("Could not save your request. Please try again in a moment.");
    }
    const row = Array.isArray(rows) ? rows[0] : rows;
    if (!row) throw new Error("No booking was returned.");

    const publicRef = row.public_ref as string;
    const bookingId = row.id as string;

    // Queue notifications for the outbox (kept for the retry worker / admin monitor)
    try {
      await supabaseAdmin.from("notification_outbox").insert([
        {
          booking_id: bookingId,
          channel: "email",
          template_key: "customer.request_received",
          recipient: data.contact_email || "",
          payload: { public_ref: publicRef, name: data.contact_full_name },
          idempotency_key: `req-recv-cust-${publicRef}`,
          state: data.contact_email ? "queued" : "skipped",
        },
        {
          booking_id: bookingId,
          channel: "email",
          template_key: "admin.new_lead",
          recipient: "luxemelora@gmail.com",
          payload: { public_ref: publicRef, name: data.contact_full_name, city: data.city },
          idempotency_key: `req-recv-admin-${publicRef}`,
        },
        {
          booking_id: bookingId,
          channel: "whatsapp",
          template_key: "customer.request_received",
          recipient: data.contact_phone,
          payload: { public_ref: publicRef, name: data.contact_full_name },
          idempotency_key: `req-recv-wa-${publicRef}`,
        },
      ]);
    } catch (e) {
      console.warn("Failed to queue notifications", e);
    }

    // Send email notifications immediately through the existing Gmail connector.
    // No separate worker module is required, so this stays build-safe in Lovable.
    try {
      const {
        sendAdminNewBookingEmail,
        sendCustomerBookingReceivedEmail,
      } = await import("./admin-email.server");

      const svcRows = await supabaseAdmin
        .from("booking_services")
        .select("services(name)")
        .eq("booking_id", bookingId);

      const services = (svcRows.data ?? [])
        .map((r: any) => r.services?.name)
        .filter(Boolean) as string[];

      if (data.contact_email) {
        const customerResult = await sendCustomerBookingReceivedEmail({
          publicRef,
          name: data.contact_full_name,
          email: data.contact_email,
          eventType: data.event_type,
          eventDate: data.event_date,
          eventStartTime: data.event_start_time || null,
          city: data.city,
        });

        await supabaseAdmin
          .from("notification_outbox")
          .update({
            state: customerResult.sent ? "sent" : "failed",
            attempts: 1,
            last_error: customerResult.sent
              ? null
              : customerResult.reason || "unknown",
            next_attempt_at: null,
          } as never)
          .eq("booking_id", bookingId)
          .eq("channel", "email")
          .eq("template_key", "customer.request_received");

        await supabaseAdmin.from("notification_logs").insert({
          booking_id: bookingId,
          channel: "email",
          event: customerResult.sent ? "sent" : "failed",
          detail: {
            template_key: "customer.request_received",
            recipient: data.contact_email,
            reason: customerResult.sent
              ? null
              : customerResult.reason || "unknown",
          },
        } as never);
      }

      const adminResult = await sendAdminNewBookingEmail({
        publicRef,
        bookingId,
        name: data.contact_full_name,
        phone: data.contact_phone,
        email: data.contact_email || null,
        services: services.length ? services : data.service_slugs,
        eventType: data.event_type,
        eventDate: data.event_date,
        eventStartTime: data.event_start_time || null,
        city: data.city,
        venueName: data.venue_name || null,
        venueAddress: data.venue_address || null,
        partySize: data.party_size,
        notes: data.look_notes || data.special_requirements || null,
      });

      await supabaseAdmin
        .from("notification_outbox")
        .update({
          state: adminResult.sent ? "sent" : "failed",
          attempts: 1,
          last_error: adminResult.sent
            ? null
            : adminResult.reason || "unknown",
          next_attempt_at: null,
        } as never)
        .eq("booking_id", bookingId)
        .eq("channel", "email")
        .eq("template_key", "admin.new_lead");

      await supabaseAdmin.from("notification_logs").insert({
        booking_id: bookingId,
        channel: "email",
        event: adminResult.sent ? "sent" : "failed",
        detail: {
          template_key: "admin.new_lead",
          recipient: "luxemelora@gmail.com",
          reason: adminResult.sent ? null : adminResult.reason || "unknown",
        },
      } as never);

      // Automatic WhatsApp is not configured yet. Keep the monitor honest
      // instead of leaving these rows permanently queued.
      await supabaseAdmin
        .from("notification_outbox")
        .update({
          state: "skipped",
          last_error: "whatsapp_provider_not_configured",
          next_attempt_at: null,
        } as never)
        .eq("booking_id", bookingId)
        .eq("channel", "whatsapp");
    } catch (e) {
      console.error("Email notification dispatch failed (booking still saved)", e);
    }

    return {
      ok: true as const,
      public_ref: publicRef,
      tracking_token: row.tracking_token as string,
    };
  });

const trackingSchema = z.object({ token: z.string().min(16).max(128) });

export const getBookingByToken = createServerFn({ method: "GET" })
  .inputValidator((raw: unknown) => trackingSchema.parse(raw))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: json, error } = await supabaseAdmin.rpc("get_booking_by_token", {
      _token: data.token,
    });
    if (error) {
      console.error("get_booking_by_token failed", error);
      throw new Error("Could not look up your booking.");
    }
    return (json ?? null) as unknown as {
      public_ref: string;
      status: string;
      event_type: string;
      event_date: string;
      city: string;
      location_type: string;
      party_size: number;
      contact_full_name: string;
      created_at: string;
      customer_visible_notes: string | null;
      quote: null | {
        total_amount: number;
        service_amount: number;
        travel_amount: number;
        stay_amount: number;
        adjustments: number;
        valid_until: string | null;
        customer_visible_notes: string | null;
      };
      advance_expected: number | null;
      advance_received: number | null;
      services: string[] | null;
    } | null;
  });

/* ---------------- customer track-my-booking ---------------- */

function normalizeDigits(s: string) {
  return (s || "").replace(/\D+/g, "");
}
function normalizeRef(s: string) {
  return (s || "").trim().toUpperCase().replace(/\s+/g, "");
}

const lookupSchema = z.object({
  public_ref: z.string().trim().min(4).max(40),
  phone: z.string().trim().min(4).max(30),
});

export type CustomerBookingView = {
  public_ref: string;
  status: string;
  contact_full_name: string;
  event_type: string;
  event_date: string;
  event_start_time: string | null;
  ready_by_time: string | null;
  party_size: number;
  location_type: string;
  city: string;
  venue_name: string | null;
  venue_address: string | null;
  services: string[];
  customer_visible_notes: string | null;
  created_at: string;
  updated_at: string;
  reschedules: Array<{
    previous_event_date: string;
    previous_event_start_time: string | null;
    new_event_date: string;
    new_event_start_time: string | null;
    reason: string | null;
    created_at: string;
  }>;
  timeline: Array<{ status: string; created_at: string }>;
};

export const lookupBookingByRefAndPhone = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => lookupSchema.parse(raw))
  .handler(async ({ data }): Promise<CustomerBookingView | null> => {
    const ref = normalizeRef(data.public_ref);
    const phoneDigits = normalizeDigits(data.phone);
    if (!ref || phoneDigits.length < 6) {
      // constant-time-ish delay to slow brute force
      await new Promise((r) => setTimeout(r, 500));
      return null;
    }
    const phoneTail = phoneDigits.slice(-10);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("booking_requests")
      .select(
        "id,public_ref,status,contact_full_name,contact_phone,event_type,event_date,event_start_time,ready_by_time,party_size,location_type,city,venue_name,venue_address,customer_visible_notes,created_at,updated_at"
      )
      .eq("public_ref", ref)
      .maybeSingle();

    if (error) {
      console.error("lookup failed", error);
      await new Promise((r) => setTimeout(r, 400));
      return null;
    }
    if (!row) {
      await new Promise((r) => setTimeout(r, 400));
      return null;
    }

    const dbTail = normalizeDigits(row.contact_phone as string).slice(-10);
    // timing-safe-ish compare
    if (dbTail.length < 6 || dbTail !== phoneTail) {
      await new Promise((r) => setTimeout(r, 400));
      return null;
    }

    const bookingId = row.id as string;

    const [{ data: svcRows }, { data: reschedRows }, { data: histRows }] = await Promise.all([
      supabaseAdmin
        .from("booking_services")
        .select("services(name, display_order)")
        .eq("booking_id", bookingId),
      supabaseAdmin
        .from("booking_reschedules")
        .select("previous_event_date,previous_event_start_time,new_event_date,new_event_start_time,reason,created_at")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: false }),
      supabaseAdmin
        .from("booking_status_history")
        .select("to_status,created_at")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: true }),
    ]);

    const services: string[] = (svcRows ?? [])
      .map((r: any) => r.services?.name)
      .filter(Boolean) as string[];

    return {
      public_ref: row.public_ref as string,
      status: row.status as string,
      contact_full_name: row.contact_full_name as string,
      event_type: row.event_type as string,
      event_date: row.event_date as string,
      event_start_time: (row.event_start_time as string | null) ?? null,
      ready_by_time: (row.ready_by_time as string | null) ?? null,
      party_size: row.party_size as number,
      location_type: row.location_type as string,
      city: row.city as string,
      venue_name: (row.venue_name as string | null) ?? null,
      venue_address: (row.venue_address as string | null) ?? null,
      services,
      customer_visible_notes: (row.customer_visible_notes as string | null) ?? null,
      created_at: row.created_at as string,
      updated_at: row.updated_at as string,
      reschedules: (reschedRows ?? []).map((r: any) => ({
        previous_event_date: r.previous_event_date,
        previous_event_start_time: r.previous_event_start_time,
        new_event_date: r.new_event_date,
        new_event_start_time: r.new_event_start_time,
        reason: r.reason,
        created_at: r.created_at,
      })),
      timeline: (histRows ?? []).map((r: any) => ({
        status: r.to_status,
        created_at: r.created_at,
      })),
    };
  });
