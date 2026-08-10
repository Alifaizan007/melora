import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

// Allowed forward status transitions. Special: any active status can move to
// declined / cancelled / archived. `reschedule_requested` and `rescheduled`
// are always reachable while the booking is active.
export const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  new_lead: ["under_review", "declined"],
  under_review: ["quote_ready", "declined"],
  quote_ready: ["awaiting_advance", "declined"],
  awaiting_advance: ["advance_received", "declined", "cancelled"],
  advance_received: ["confirmed", "cancelled"],
  confirmed: ["assigned_artist", "reschedule_requested", "completed", "cancelled"],
  assigned_artist: ["reschedule_requested", "completed", "cancelled"],
  reschedule_requested: ["rescheduled", "cancelled"],
  rescheduled: ["confirmed", "assigned_artist", "cancelled"],
  completed: ["archived"],
  declined: ["archived"],
  cancelled: ["archived"],
  archived: [],
};

async function getStaffDb(userId: string) {
  // Admin server functions should not depend on the user-session RLS path for
  // their role check. Verify the authenticated user against user_roles using
  // the server-only service-role client, then use that same trusted client for
  // the admin operation.
  const { supabaseAdmin } = await import(
    "@/integrations/supabase/client.server"
  );

  const db: any = supabaseAdmin;

  const { data: roleRows, error } = await db
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);

  if (error) {
    throw new Error(`Failed to verify role: ${error.message}`);
  }

  const roles = (roleRows ?? []).map((row: any) =>
    String(row.role ?? "").toLowerCase(),
  );

  const allowedRoles = new Set([
    "owner",
    "admin",
    "staff",
    "super_admin",
  ]);

  if (!roles.some((role: string) => allowedRoles.has(role))) {
    throw new Error(
      roles.length > 0
        ? `Forbidden role: ${roles.join(", ")}`
        : "Forbidden: no staff role assigned",
    );
  }

  return db;
}

/* ---------------- overview ---------------- */

export const dashboardMetrics = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await getStaffDb(context.userId);
    const today = new Date().toISOString().slice(0, 10);
    const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

    const counts = async (filter: (q: any) => any) => {
      const { count, error } = await filter(
        db.from("booking_requests").select("id", { count: "exact", head: true })
      );
      if (error) throw new Error(error.message);
      return count ?? 0;
    };

    const [newLeads, underReview, awaitingAdv, confirmed, upcoming, notifFailed] = await Promise.all([
      counts((q) => q.eq("status", "new_lead")),
      counts((q) => q.eq("status", "under_review")),
      counts((q) => q.eq("status", "awaiting_advance")),
      counts((q) => q.eq("status", "confirmed")),
      counts((q) => q.in("status", ["confirmed", "assigned_artist"]).gte("event_date", today).lte("event_date", in30)),
      (async () => {
        const { count } = await db
          .from("notification_outbox")
          .select("id", { count: "exact", head: true })
          .eq("state", "failed");
        return count ?? 0;
      })(),
    ]);

    const { data: recent } = await db
      .from("booking_requests")
      .select("id,public_ref,contact_full_name,event_type,event_date,city,status,created_at")
      .order("created_at", { ascending: false })
      .limit(8);

    return {
      metrics: { newLeads, underReview, awaitingAdv, confirmed, upcoming, notifFailed },
      recent: recent ?? [],
    };
  });

/* ---------------- bookings list ---------------- */

const listSchema = z.object({
  status: z.string().optional(),
  search: z.string().optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(5).max(200).default(25),
  sort: z.enum(["created_desc", "created_asc", "event_asc", "event_desc"]).default("created_desc"),
});

export const listBookingRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => listSchema.parse(raw ?? {}))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    let q = db
      .from("booking_requests")
      .select(
        "id,public_ref,status,contact_full_name,contact_phone,contact_email,event_type,event_date,event_start_time,city,state,location_type,party_size,created_at,tracking_token",
        { count: "exact" }
      );
    if (data.status) q = q.eq("status", data.status as never);
    if (data.from) q = q.gte("event_date", data.from);
    if (data.to) q = q.lte("event_date", data.to);
    if (data.search && data.search.trim()) {
      const t = `%${data.search.trim()}%`;
      q = q.or(
        `public_ref.ilike.${t},contact_full_name.ilike.${t},contact_phone.ilike.${t},contact_email.ilike.${t},city.ilike.${t}`
      );
    }
    switch (data.sort) {
      case "created_asc":
        q = q.order("created_at", { ascending: true }); break;
      case "event_asc":
        q = q.order("event_date", { ascending: true }); break;
      case "event_desc":
        q = q.order("event_date", { ascending: false }); break;
      default:
        q = q.order("created_at", { ascending: false });
    }
    const fromIdx = (data.page - 1) * data.pageSize;
    q = q.range(fromIdx, fromIdx + data.pageSize - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    return { rows: rows ?? [], total: count ?? 0, page: data.page, pageSize: data.pageSize };
  });

/* ---------------- booking detail ---------------- */

export const getBookingDetail = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => z.object({ id: z.string().uuid() }).parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const [
      { data: booking, error: bErr },
      { data: services },
      { data: history },
      { data: quote },
      { data: payments },
      { data: assignments },
      { data: notifications },
      { data: reschedules },
    ] = await Promise.all([
      db.from("booking_requests").select("*").eq("id", data.id).maybeSingle(),
      db
        .from("booking_services")
        .select("service_id, quantity, services(slug,name)")
        .eq("booking_id", data.id),
      db
        .from("booking_status_history")
        .select("id,from_status,to_status,reason,created_at,actor_label")
        .eq("booking_id", data.id)
        .order("created_at", { ascending: false }),
      db
        .from("quotes")
        .select("*")
        .eq("booking_id", data.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      db
        .from("payments")
        .select("*")
        .eq("booking_id", data.id)
        .order("received_at", { ascending: false, nullsFirst: false }),
      db
        .from("artist_assignments")
        .select("*")
        .eq("booking_id", data.id)
        .order("created_at", { ascending: false }),
      db
        .from("notification_outbox")
        .select("id,channel,template_key,recipient,state,attempts,last_error,created_at")
        .eq("booking_id", data.id)
        .order("created_at", { ascending: false }),
      db
        .from("booking_reschedules")
        .select("id,previous_event_date,previous_event_start_time,new_event_date,new_event_start_time,reason,created_at")
        .eq("booking_id", data.id)
        .order("created_at", { ascending: false }),
    ]);
    if (bErr) throw new Error(bErr.message);
    // Same-day conflicts (other active bookings on the same event_date)
    let sameDay: any[] = [];
    if (booking?.event_date) {
      const { data: sd } = await db
        .from("booking_requests")
        .select("id,public_ref,contact_full_name,event_start_time,ready_by_time,status")
        .neq("id", data.id)
        .eq("event_date", booking.event_date)
        .in("status", ["confirmed", "assigned_artist", "awaiting_advance", "advance_received"] as never);
      sameDay = sd ?? [];
    }
    return {
      booking,
      services: services ?? [],
      history: history ?? [],
      quote,
      payments: payments ?? [],
      assignments: assignments ?? [],
      notifications: notifications ?? [],
      reschedules: reschedules ?? [],
      conflicts: sameDay,
      allowed: ALLOWED_TRANSITIONS[booking?.status ?? ""] ?? [],
    };
  });


/* ---------------- status transitions ---------------- */

export const updateBookingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.string().min(2).max(40),
        reason: z.string().max(600).optional(),
        force: z.boolean().default(false),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: existing, error: e0 } = await db
      .from("booking_requests")
      .select("status")
      .eq("id", data.id)
      .maybeSingle();
    if (e0) throw new Error(e0.message);
    if (!existing) throw new Error("Booking not found");
    const current = existing.status as string;
    const allowed = ALLOWED_TRANSITIONS[current] ?? [];
    if (!data.force && !allowed.includes(data.status)) {
      throw new Error(
        `Cannot move from "${current}" to "${data.status}". Allowed: ${allowed.join(", ") || "(none)"}.`
      );
    }
    if (data.status === "advance_received") {
      const { data: paid } = await db
        .from("payments")
        .select("received_amount")
        .eq("booking_id", data.id)
        .eq("kind", "advance");
      const total = (paid ?? []).reduce((s: number, p: any) => s + Number(p.received_amount ?? 0), 0);
      if (total <= 0) {
        throw new Error("Record the advance payment before marking it received.");
      }
    }
    const { error } = await db
      .from("booking_requests")
      .update({ status: data.status as never })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    // The tg_booking_status_history trigger writes the history row.
    // Attach reason and force flag via audit_logs when supplied.
    if (data.reason || data.force) {
      await db.from("audit_logs").insert({
        actor_id: context.userId,
        actor_label: "admin",
        action: data.force ? "status_override" : "status_change",
        entity_type: "booking_request",
        entity_id: data.id,
        old_value: { status: current } as never,
        new_value: { status: data.status } as never,
        reason: data.reason ?? null,
      } as never);
    }
    return { ok: true };
  });

/* ---------------- notes ---------------- */

export const updateBookingNotes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        admin_notes: z.string().max(4000).optional(),
        customer_visible_notes: z.string().max(2000).optional(),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const patch: any = {};
    if (data.admin_notes !== undefined) patch.admin_notes = data.admin_notes;
    if (data.customer_visible_notes !== undefined) patch.customer_visible_notes = data.customer_visible_notes;
    const { error } = await db.from("booking_requests").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ---------------- quote ---------------- */

export const upsertQuote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        booking_id: z.string().uuid(),
        service_amount: z.number().min(0).max(10_000_000),
        travel_amount: z.number().min(0).max(10_000_000).default(0),
        stay_amount: z.number().min(0).max(10_000_000).default(0),
        adjustments: z.number().min(-10_000_000).max(10_000_000).default(0),
        internal_breakdown: z.string().max(4000).optional(),
        customer_visible_notes: z.string().max(2000).optional(),
        valid_until: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        release: z.boolean().default(false),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const total = data.service_amount + data.travel_amount + data.stay_amount + data.adjustments;
    const { data: existing } = await db
      .from("quotes")
      .select("id,released_at")
      .eq("booking_id", data.booking_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const patch: any = {
      booking_id: data.booking_id,
      service_amount: data.service_amount,
      travel_amount: data.travel_amount,
      stay_amount: data.stay_amount,
      adjustments: data.adjustments,
      total_amount: total,
      internal_breakdown: data.internal_breakdown ?? null,
      customer_visible_notes: data.customer_visible_notes ?? null,
      valid_until: data.valid_until ?? null,
      created_by: context.userId,
    };
    if (data.release) patch.released_at = new Date().toISOString();
    let quoteId: string;
    if (existing?.id) {
      const { error } = await db.from("quotes").update(patch).eq("id", existing.id);
      if (error) throw new Error(error.message);
      quoteId = existing.id;
    } else {
      const { data: ins, error } = await db.from("quotes").insert(patch).select("id").single();
      if (error) throw new Error(error.message);
      quoteId = ins.id;
    }
    // Ensure an advance payment expectation exists
    const { data: adv } = await db
      .from("payments")
      .select("id")
      .eq("booking_id", data.booking_id)
      .eq("kind", "advance")
      .maybeSingle();
    const { data: settings } = await db
      .from("business_settings")
      .select("advance_amount")
      .maybeSingle();
    const advanceAmt = Number(settings?.advance_amount ?? 5000);
    if (!adv) {
      await db.from("payments").insert({
        booking_id: data.booking_id,
        kind: "advance",
        expected_amount: advanceAmt,
        recorded_by: context.userId,
      } as never);
    }
    await db.from("audit_logs").insert({
      actor_id: context.userId,
      actor_label: "admin",
      action: data.release ? "quote_released" : "quote_saved",
      entity_type: "quote",
      entity_id: quoteId,
      new_value: patch as never,
    } as never);
    return { ok: true, quote_id: quoteId, total };
  });

/* ---------------- payment ---------------- */

export const recordPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        booking_id: z.string().uuid(),
        kind: z.enum(["advance", "balance", "other"]).default("advance"),
        received_amount: z.number().min(0).max(10_000_000),
        received_at: z.string().optional(),
        reference: z.string().max(200).optional(),
        notes: z.string().max(600).optional(),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: existing } = await db
      .from("payments")
      .select("id")
      .eq("booking_id", data.booking_id)
      .eq("kind", data.kind)
      .maybeSingle();
    const patch: any = {
      booking_id: data.booking_id,
      kind: data.kind,
      received_amount: data.received_amount,
      received_at: data.received_at ?? new Date().toISOString(),
      reference: data.reference ?? null,
      notes: data.notes ?? null,
      recorded_by: context.userId,
    };
    if (existing?.id) {
      const { error } = await db.from("payments").update(patch).eq("id", existing.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await db.from("payments").insert(patch);
      if (error) throw new Error(error.message);
    }
    await db.from("audit_logs").insert({
      actor_id: context.userId,
      actor_label: "admin",
      action: "payment_recorded",
      entity_type: "booking_request",
      entity_id: data.booking_id,
      new_value: patch as never,
    } as never);
    return { ok: true };
  });

/* ---------------- artist assign ---------------- */

export const assignArtist = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        booking_id: z.string().uuid(),
        artist_name: z.string().trim().min(2).max(120),
        is_primary: z.boolean().default(true),
        notes: z.string().max(400).optional(),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { error } = await db.from("artist_assignments").insert({
      booking_id: data.booking_id,
      artist_name: data.artist_name,
      is_primary: data.is_primary,
      notes: data.notes ?? null,
    } as never);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ---------------- calendar ---------------- */

export const listCalendar = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const [{ data: bookings }, { data: blocks }] = await Promise.all([
      db
        .from("booking_requests")
        .select("id,public_ref,contact_full_name,event_type,event_date,event_start_time,city,status")
        .gte("event_date", data.from)
        .lte("event_date", data.to)
        .order("event_date", { ascending: true }),
      db
        .from("availability_blocks")
        .select("id,block_date,start_time,end_time,reason")
        .gte("block_date", data.from)
        .lte("block_date", data.to)
        .order("block_date", { ascending: true }),
    ]);
    return { bookings: bookings ?? [], blocks: blocks ?? [] };
  });

export const addAvailabilityBlock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        block_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        reason: z.string().max(200).optional(),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { error } = await db.from("availability_blocks").insert({
      block_date: data.block_date,
      reason: data.reason ?? null,
      created_by: context.userId,
    } as never);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const removeAvailabilityBlock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => z.object({ id: z.string().uuid() }).parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { error } = await db.from("availability_blocks").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ---------------- notifications ---------------- */

export const listNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z.object({ state: z.string().optional(), limit: z.number().int().min(1).max(500).default(100) }).parse(raw ?? {})
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    let q = db
      .from("notification_outbox")
      .select("id,booking_id,channel,template_key,recipient,state,attempts,last_error,created_at,updated_at")
      .order("created_at", { ascending: false })
      .limit(data.limit);
    if (data.state) q = q.eq("state", data.state as never);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

export const retryNotification = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) => z.object({ id: z.string().uuid() }).parse(raw))
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);

    const { data: notification, error: nErr } = await db
      .from("notification_outbox")
      .select("id,booking_id,channel,template_key,recipient,attempts")
      .eq("id", data.id)
      .maybeSingle();

    if (nErr) throw new Error(nErr.message);
    if (!notification) throw new Error("Notification not found");

    if (notification.channel !== "email") {
      await db
        .from("notification_outbox")
        .update({
          state: "skipped",
          last_error: "whatsapp_provider_not_configured",
          next_attempt_at: null,
        } as never)
        .eq("id", data.id);

      throw new Error(
        "Automatic WhatsApp delivery is not configured. Use the booking detail page to message the customer manually.",
      );
    }

    if (!notification.booking_id || !notification.recipient) {
      throw new Error("Notification is missing booking or recipient details");
    }

    const { data: booking, error: bErr } = await db
      .from("booking_requests")
      .select(
        "id,public_ref,contact_full_name,contact_phone,contact_email,event_type,event_date,event_start_time,city,venue_name,venue_address,party_size,look_notes,special_requirements",
      )
      .eq("id", notification.booking_id)
      .maybeSingle();

    if (bErr) throw new Error(bErr.message);
    if (!booking) throw new Error("Booking not found");

    const {
      sendAdminNewBookingEmail,
      sendCustomerBookingReceivedEmail,
    } = await import("./admin-email.server");

    let result: { sent: boolean; reason?: string };

    if (notification.template_key === "customer.request_received") {
      result = await sendCustomerBookingReceivedEmail({
        publicRef: booking.public_ref,
        name: booking.contact_full_name,
        email: notification.recipient,
        eventType: booking.event_type,
        eventDate: booking.event_date,
        eventStartTime: booking.event_start_time,
        city: booking.city,
      });
    } else if (notification.template_key === "admin.new_lead") {
      const { data: serviceRows } = await db
        .from("booking_services")
        .select("services(name)")
        .eq("booking_id", booking.id);

      const services = (serviceRows ?? [])
        .map((r: any) => r.services?.name)
        .filter(Boolean) as string[];

      result = await sendAdminNewBookingEmail({
        publicRef: booking.public_ref,
        bookingId: booking.id,
        name: booking.contact_full_name,
        phone: booking.contact_phone,
        email: booking.contact_email,
        services,
        eventType: booking.event_type,
        eventDate: booking.event_date,
        eventStartTime: booking.event_start_time,
        city: booking.city,
        venueName: booking.venue_name,
        venueAddress: booking.venue_address,
        partySize: booking.party_size,
        notes: booking.look_notes || booking.special_requirements || null,
      });
    } else {
      throw new Error(
        `Unsupported email template: ${notification.template_key}`,
      );
    }

    const attempts = Number(notification.attempts ?? 0) + 1;

    const { error: updateErr } = await db
      .from("notification_outbox")
      .update({
        state: result.sent ? "sent" : "failed",
        attempts,
        last_error: result.sent ? null : result.reason || "unknown",
        next_attempt_at: null,
      } as never)
      .eq("id", data.id);

    if (updateErr) throw new Error(updateErr.message);

    await db.from("notification_logs").insert({
      booking_id: notification.booking_id,
      channel: "email",
      event: result.sent ? "sent" : "failed",
      detail: {
        notification_id: data.id,
        template_key: notification.template_key,
        recipient: notification.recipient,
        reason: result.sent ? null : result.reason || "unknown",
      },
    } as never);

    if (!result.sent) {
      throw new Error(
        result.reason === "gmail_connector_not_linked"
          ? "Gmail connector is not linked or its server keys are missing."
          : `Email delivery failed: ${result.reason || "unknown error"}`,
      );
    }

    return { ok: true };
  });

/* ---------------- settings ---------------- */

export const getBusinessSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await getStaffDb(context.userId);
    const { data, error } = await db
      .from("business_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data;
  });

export const updateBusinessSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        brand_name: z.string().trim().min(2).max(120).optional(),
        public_email: z.string().email().max(200).optional(),
        public_whatsapp: z.string().trim().min(6).max(20).optional(),
        admin_notify_whatsapp: z.string().trim().max(20).optional(),
        admin_notify_email: z.string().email().max(200).optional(),
        base_city: z.string().trim().max(80).optional(),
        advance_amount: z.number().min(0).max(1_000_000).optional(),
        hold_hours: z.number().int().min(0).max(720).optional(),
        reminder_days_before: z.number().int().min(0).max(60).optional(),
        policy_booking: z.string().max(20000).optional(),
        policy_privacy: z.string().max(20000).optional(),
        policy_terms: z.string().max(20000).optional(),
      })
      .parse(raw ?? {})
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: existing } = await db
      .from("business_settings")
      .select("id")
      .limit(1)
      .maybeSingle();
    const patch: any = { ...data, updated_at: new Date().toISOString() };
    if (existing?.id) {
      const { error } = await db.from("business_settings").update(patch).eq("id", existing.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await db.from("business_settings").insert(patch);
      if (error) throw new Error(error.message);
    }
    return { ok: true };
  });

/* ---------------- audit ---------------- */

export const listAuditLogs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z.object({ entity_id: z.string().uuid().optional(), limit: z.number().int().min(1).max(500).default(50) }).parse(raw ?? {})
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    let q = db
      .from("audit_logs")
      .select("id,action,entity_type,entity_id,actor_label,reason,new_value,old_value,created_at")
      .order("created_at", { ascending: false })
      .limit(data.limit);
    if (data.entity_id) q = q.eq("entity_id", data.entity_id);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

/* ---------------- reschedule ---------------- */

export const rescheduleBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((raw: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        new_event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        new_event_start_time: z
          .string()
          .regex(/^\d{2}:\d{2}(:\d{2})?$/)
          .optional()
          .or(z.literal("")),
        reason: z.string().max(600).optional(),
      })
      .parse(raw)
  )
  .handler(async ({ data, context }) => {
    const db = await getStaffDb(context.userId);
    const { data: existing, error: e0 } = await db
      .from("booking_requests")
      .select("event_date,event_start_time,status")
      .eq("id", data.id)
      .maybeSingle();
    if (e0) throw new Error(e0.message);
    if (!existing) throw new Error("Booking not found");

    const newTime = data.new_event_start_time && data.new_event_start_time.length > 0
      ? data.new_event_start_time
      : null;

    // Preserve prior schedule
    const { error: insErr } = await db.from("booking_reschedules").insert({
      booking_id: data.id,
      previous_event_date: existing.event_date,
      previous_event_start_time: existing.event_start_time,
      new_event_date: data.new_event_date,
      new_event_start_time: newTime,
      reason: data.reason ?? null,
      created_by: context.userId,
    } as never);
    if (insErr) throw new Error(insErr.message);

    // Apply new schedule + set status='rescheduled'
    const { error: upErr } = await db
      .from("booking_requests")
      .update({
        event_date: data.new_event_date,
        event_start_time: newTime,
        status: "rescheduled" as never,
      })
      .eq("id", data.id);
    if (upErr) throw new Error(upErr.message);

    await db.from("audit_logs").insert({
      actor_id: context.userId,
      actor_label: "admin",
      action: "booking_rescheduled",
      entity_type: "booking_request",
      entity_id: data.id,
      old_value: {
        event_date: existing.event_date,
        event_start_time: existing.event_start_time,
        status: existing.status,
      } as never,
      new_value: {
        event_date: data.new_event_date,
        event_start_time: newTime,
        status: "rescheduled",
      } as never,
      reason: data.reason ?? null,
    } as never);

    return { ok: true };
  });
