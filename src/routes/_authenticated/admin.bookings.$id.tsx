import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import {
  getBookingDetail,
  updateBookingStatus,
  updateBookingNotes,
  upsertQuote,
  recordPayment,
  assignArtist,
  rescheduleBooking,
} from "@/lib/admin.functions";

import { statusLabel } from "@/lib/booking-shared";

export const Route = createFileRoute("/_authenticated/admin/bookings/$id")({
  head: () => ({
    meta: [
      { title: "Booking · Studio · Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: BookingDetail,
});

function BookingDetail() {
  const { id } = useParams({ from: "/_authenticated/admin/bookings/$id" });
  const detail = useServerFn(getBookingDetail);
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ["admin-booking", id],
    queryFn: () => detail({ data: { id } }),
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-booking", id] });
  const b: any = q.data?.booking;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 text-[#2b211a] md:px-8 md:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link to="/admin/bookings" className="text-xs tracking-[0.3em] uppercase text-[#655347]/60 hover:text-[#a97d54]">
          ← All bookings
        </Link>
        {b && (
          <div className="text-right">
            <p className="font-mono text-[#a97d54] text-lg">{b.public_ref}</p>
            <p className="text-[0.65rem] text-[#655347]/50">Submitted {new Date(b.created_at).toLocaleString()}</p>
          </div>
        )}
      </div>

      {q.isLoading && <p className="text-[#655347]/60">Loading…</p>}
      {q.isError && (
        <p className="text-[#b86d74] text-sm">{q.error instanceof Error ? q.error.message : "Failed to load"}</p>
      )}

      {b && (
        <div className="grid lg:grid-cols-3 gap-4 md:gap-6">
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <CustomerCard b={b} />
            <ServicesCard services={q.data?.services ?? []} />
            <NotesCard b={b} onSaved={invalidate} />
            <QuoteCard bookingId={id} quote={q.data?.quote} onSaved={invalidate} />
            <PaymentsCard bookingId={id} payments={q.data?.payments ?? []} onSaved={invalidate} />
            <TimelineCard history={q.data?.history ?? []} />
            <NotificationsCard notifications={q.data?.notifications ?? []} />
          </div>
          <aside className="space-y-4 md:space-y-6">
            <StatusCard
              bookingId={id}
              current={b.status}
              allowed={q.data?.allowed ?? []}
              onSaved={invalidate}
            />
            <RescheduleCard
              bookingId={id}
              currentDate={b.event_date}
              currentTime={b.event_start_time}
              reschedules={(q.data as any)?.reschedules ?? []}
              onSaved={invalidate}
            />
            <ContactCard b={b} />
            <ArtistCard
              bookingId={id}
              assignments={q.data?.assignments ?? []}
              onSaved={invalidate}
            />
            <ConflictsCard conflicts={q.data?.conflicts ?? []} />
          </aside>

        </div>
      )}
    </div>
  );
}

/* ---------- Cards ---------- */

function Card({ title, children, action }: { title?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-[1.35rem] border border-white/70 bg-white/62 p-5 shadow-[0_18px_55px_rgba(78,52,36,.06)] backdrop-blur-xl">
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[0.65rem] tracking-[0.3em] uppercase text-[#655347]/60">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

function Kv({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div>
      <p className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">{k}</p>
      <p className="mt-1 text-sm text-[#2b211a]">{v}</p>
    </div>
  );
}

function CustomerCard({ b }: { b: any }) {
  return (
    <Card>
      <h2 className="font-serif text-2xl mb-1">{b.contact_full_name}</h2>
      <p className="text-xs text-[#655347]/50 mb-5">
        {b.event_type} · {b.event_date}{b.event_start_time ? ` · ${b.event_start_time}` : ""} · {b.city}
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Kv k="Phone" v={b.contact_phone} />
        <Kv k="Email" v={b.contact_email || "—"} />
        <Kv k="Instagram" v={b.contact_instagram || "—"} />
        <Kv k="Preferred contact" v={b.preferred_contact} />
        <Kv k="Party size" v={String(b.party_size)} />
        <Kv k="Location" v={b.location_type} />
        <Kv k="Venue" v={b.venue_name || "—"} />
        <Kv k="City / State" v={`${b.city}${b.state ? `, ${b.state}` : ""}`} />
        <Kv k="Outstation" v={b.is_outstation ? "Yes" : "No"} />
      </div>
      {b.venue_address && (
        <div className="mt-4"><Kv k="Venue address" v={b.venue_address} /></div>
      )}
      {b.look_notes && (
        <div className="mt-4">
          <p className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">Look notes</p>
          <p className="mt-1 text-sm whitespace-pre-wrap text-[#4f4036]/85">{b.look_notes}</p>
        </div>
      )}
      {b.outfit_palette && (
        <div className="mt-4"><Kv k="Outfit / palette" v={b.outfit_palette} /></div>
      )}
      {b.special_requirements && (
        <div className="mt-4"><Kv k="Special requirements" v={b.special_requirements} /></div>
      )}
    </Card>
  );
}

function ServicesCard({ services }: { services: any[] }) {
  return (
    <Card title="Services requested">
      {services.length === 0 && <p className="text-sm text-[#655347]/60">No services linked.</p>}
      <div className="flex flex-wrap gap-2">
        {services.map((s: any) => (
          <span
            key={s.service_id}
            className="inline-flex items-center gap-2 rounded-full border border-[#b68a62]/26 px-3 py-1 text-xs text-[#a97d54]"
          >
            {s.services?.name ?? s.services?.slug ?? "Service"}
            {s.quantity > 1 && <span className="text-[#655347]/60">×{s.quantity}</span>}
          </span>
        ))}
      </div>
    </Card>
  );
}

function NotesCard({ b, onSaved }: { b: any; onSaved: () => void }) {
  const [admin, setAdmin] = useState(b.admin_notes ?? "");
  const [customer, setCustomer] = useState(b.customer_visible_notes ?? "");
  const fn = useServerFn(updateBookingNotes);
  const m = useMutation({
    mutationFn: () => fn({ data: { id: b.id, admin_notes: admin, customer_visible_notes: customer } }),
    onSuccess: onSaved,
  });
  useEffect(() => { setAdmin(b.admin_notes ?? ""); setCustomer(b.customer_visible_notes ?? ""); }, [b.id]);

  return (
    <Card title="Notes">
      <label className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">Admin notes (private)</label>
      <textarea
        value={admin}
        onChange={(e) => setAdmin(e.target.value)}
        rows={3}
        className="mt-1 w-full rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white"
        placeholder="Internal notes, not shown to customer"
      />
      <label className="mt-4 block text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">
        Customer-visible notes (shown on the tracking page)
      </label>
      <textarea
        value={customer}
        onChange={(e) => setCustomer(e.target.value)}
        rows={2}
        className="mt-1 w-full rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white"
        placeholder="What the customer will see on their booking page"
      />
      <div className="mt-3 flex items-center gap-3">
        <button
          onClick={() => m.mutate()}
          disabled={m.isPending}
          className="rounded-full bg-[#251b16] px-4 py-2.5 text-xs tracking-[0.28em] uppercase text-[#fffaf5] transition hover:bg-[#ad8154] disabled:opacity-50"
        >
          {m.isPending ? "Saving…" : "Save notes"}
        </button>
        {m.isError && <span className="text-xs text-[#b86d74]">{(m.error as Error).message}</span>}
        {m.isSuccess && <span className="text-xs text-[#5f7a67]">Saved</span>}
      </div>
    </Card>
  );
}

function QuoteCard({ bookingId, quote, onSaved }: { bookingId: string; quote: any; onSaved: () => void }) {
  const [service, setService] = useState(quote?.service_amount ?? 0);
  const [travel, setTravel] = useState(quote?.travel_amount ?? 0);
  const [stay, setStay] = useState(quote?.stay_amount ?? 0);
  const [adj, setAdj] = useState(quote?.adjustments ?? 0);
  const [notes, setNotes] = useState(quote?.customer_visible_notes ?? "");
  const [breakdown, setBreakdown] = useState(quote?.internal_breakdown ?? "");
  const [validUntil, setValidUntil] = useState(quote?.valid_until ?? "");

  useEffect(() => {
    if (!quote) return;
    setService(quote.service_amount ?? 0);
    setTravel(quote.travel_amount ?? 0);
    setStay(quote.stay_amount ?? 0);
    setAdj(quote.adjustments ?? 0);
    setNotes(quote.customer_visible_notes ?? "");
    setBreakdown(quote.internal_breakdown ?? "");
    setValidUntil(quote.valid_until ?? "");
  }, [quote?.id]);

  const total = Number(service) + Number(travel) + Number(stay) + Number(adj);
  const fn = useServerFn(upsertQuote);
  const save = useMutation({
    mutationFn: (release: boolean) =>
      fn({
        data: {
          booking_id: bookingId,
          service_amount: Number(service),
          travel_amount: Number(travel),
          stay_amount: Number(stay),
          adjustments: Number(adj),
          customer_visible_notes: notes || undefined,
          internal_breakdown: breakdown || undefined,
          valid_until: validUntil || undefined,
          release,
        },
      }),
    onSuccess: onSaved,
  });

  return (
    <Card
      title="Quote"
      action={
        quote?.released_at ? (
          <span className="text-[0.55rem] tracking-[0.3em] uppercase text-[#5f7a67]">
            Released · {new Date(quote.released_at).toLocaleDateString()}
          </span>
        ) : (
          <span className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">Draft</span>
        )
      }
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <NumField label="Service ₹" value={service} setValue={setService} />
        <NumField label="Travel ₹" value={travel} setValue={setTravel} />
        <NumField label="Stay ₹" value={stay} setValue={setStay} />
        <NumField label="Adjustments ₹" value={adj} setValue={setAdj} allowNegative />
      </div>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">Valid until</label>
          <input
            type="date"
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white"
          />
        </div>
        <div className="rounded-lg border border-[#b68a62]/26 px-4 py-3 flex items-center justify-between">
          <span className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/60">Total</span>
          <span className="font-serif text-2xl text-[#a97d54]">₹ {total.toLocaleString("en-IN")}</span>
        </div>
      </div>
      <div className="mt-4">
        <label className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">Customer-visible notes</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
          className="mt-1 w-full rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white" />
      </div>
      <div className="mt-3">
        <label className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">Internal breakdown</label>
        <textarea value={breakdown} onChange={(e) => setBreakdown(e.target.value)} rows={3}
          className="mt-1 w-full rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={() => save.mutate(false)}
          disabled={save.isPending}
          className="rounded-full border border-[#7b6250]/22 px-4 py-2 text-xs tracking-[0.3em] uppercase disabled:opacity-50"
        >
          Save draft
        </button>
        <button
          onClick={() => save.mutate(true)}
          disabled={save.isPending}
          className="rounded-full bg-[#251b16] px-4 py-2.5 text-xs tracking-[0.28em] uppercase text-[#fffaf5] transition hover:bg-[#ad8154] disabled:opacity-50"
        >
          Save & release
        </button>
        {save.isError && <span className="text-xs text-[#b86d74]">{(save.error as Error).message}</span>}
        {save.isSuccess && <span className="text-xs text-[#5f7a67]">Saved</span>}
      </div>
      <p className="mt-3 text-[0.65rem] text-[#655347]/40">
        Releasing the quote makes it visible on the customer's tracking page and seeds the advance payment expectation.
      </p>
    </Card>
  );
}

function NumField({ label, value, setValue, allowNegative }: { label: string; value: number; setValue: (n: number) => void; allowNegative?: boolean }) {
  return (
    <div>
      <label className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">{label}</label>
      <input
        type="number"
        min={allowNegative ? undefined : 0}
        value={value}
        onChange={(e) => setValue(Number(e.target.value) || 0)}
        className="mt-1 w-full rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white"
      />
    </div>
  );
}

function PaymentsCard({ bookingId, payments, onSaved }: { bookingId: string; payments: any[]; onSaved: () => void }) {
  const [kind, setKind] = useState<"advance" | "balance" | "other">("advance");
  const [amount, setAmount] = useState(0);
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const fn = useServerFn(recordPayment);
  const m = useMutation({
    mutationFn: () =>
      fn({ data: { booking_id: bookingId, kind, received_amount: Number(amount), reference: reference || undefined, notes: notes || undefined } }),
    onSuccess: () => { setAmount(0); setReference(""); setNotes(""); onSaved(); },
  });

  return (
    <Card title="Payments (manual)">
      <div className="space-y-2">
        {payments.length === 0 && <p className="text-sm text-[#655347]/60">No payments recorded yet.</p>}
        {payments.map((p: any) => (
          <div key={p.id} className="flex items-center justify-between rounded-xl border border-[#7b6250]/9 bg-white/54 px-3 py-2.5 text-sm">
            <div>
              <span className="uppercase text-[0.6rem] tracking-[0.3em] text-[#655347]/60">{p.kind}</span>
              <span className="ml-3 text-[#a97d54]">₹ {Number(p.received_amount ?? 0).toLocaleString("en-IN")}</span>
              {p.expected_amount != null && (
                <span className="ml-2 text-[#655347]/40 text-xs">/ expected ₹ {Number(p.expected_amount).toLocaleString("en-IN")}</span>
              )}
            </div>
            <div className="text-xs text-[#655347]/50">
              {p.received_at ? new Date(p.received_at).toLocaleDateString() : "—"}
              {p.reference && <span className="ml-2">· {p.reference}</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-3">
        <select value={kind} onChange={(e) => setKind(e.target.value as any)}
          className="rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white">
          <option value="advance">Advance</option>
          <option value="balance">Balance</option>
          <option value="other">Other</option>
        </select>
        <NumField label="Amount ₹" value={amount} setValue={setAmount} />
        <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Reference (UPI, txn id)"
          className="rounded-lg bg-white/82 border border-[#7b6250]/14 px-3 py-2 text-sm md:col-span-2" />
        <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional)"
          className="rounded-lg bg-white/82 border border-[#7b6250]/14 px-3 py-2 text-sm md:col-span-4" />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button onClick={() => m.mutate()} disabled={m.isPending || amount <= 0}
          className="rounded-full bg-[#251b16] px-4 py-2.5 text-xs tracking-[0.28em] uppercase text-[#fffaf5] transition hover:bg-[#ad8154] disabled:opacity-50">
          Record payment
        </button>
        {m.isError && <span className="text-xs text-[#b86d74]">{(m.error as Error).message}</span>}
      </div>
    </Card>
  );
}

function StatusCard({
  bookingId,
  current,
  allowed,
  onSaved,
}: {
  bookingId: string;
  current: string;
  allowed: string[];
  onSaved: () => void;
}) {
  const [reason, setReason] = useState("");
  const [next, setNext] = useState<string>("");
  const [force, setForce] = useState(false);
  const fn = useServerFn(updateBookingStatus);
  const m = useMutation({
    mutationFn: () => fn({ data: { id: bookingId, status: next, reason: reason || undefined, force } }),
    onSuccess: () => { setReason(""); setNext(""); setForce(false); onSaved(); },
  });

  const confirmBooking = useMutation({
    mutationFn: () =>
      fn({
        data: {
          id: bookingId,
          status: "confirmed",
          reason: reason || "Booking confirmed by admin",
          // Direct confirmation intentionally bypasses the longer internal
          // pipeline and is audit-logged by updateBookingStatus.
          force: true,
        },
      }),
    onSuccess: () => {
      setReason("");
      setNext("");
      setForce(false);
      onSaved();
    },
  });

  const canConfirm = ![
    "confirmed",
    "completed",
    "cancelled",
    "declined",
    "archived",
  ].includes(current);

  return (
    <Card title="Status">
      <p className="font-serif text-xl text-[#a97d54]">{statusLabel(current)}</p>

      {canConfirm && (
        <button
          type="button"
          onClick={() => confirmBooking.mutate()}
          disabled={confirmBooking.isPending || m.isPending}
          className="mt-4 w-full rounded-full bg-[#251b16] px-4 py-3 text-xs font-medium tracking-[0.25em] uppercase text-[#fffaf5] shadow-[0_10px_26px_rgba(47,31,21,.12)] transition hover:bg-[#ad8154] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {confirmBooking.isPending ? "Confirming…" : "Confirm Booking"}
        </button>
      )}

      <div className="mt-4 border-t border-[#7b6250]/8 pt-4">
        <label className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50">Advanced status</label>
        <select value={next} onChange={(e) => setNext(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white">
          <option value="">Select…</option>
          {allowed.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
        </select>
        {allowed.length === 0 && (
          <p className="mt-2 text-[0.65rem] text-[#655347]/50">No forward transitions from this state.</p>
        )}
      </div>
      <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={2} placeholder="Reason (optional)"
        className="mt-3 w-full rounded-lg bg-white/82 border border-[#7b6250]/14 px-3 py-2 text-sm" />
      <label className="mt-3 flex items-center gap-2 text-xs text-[#655347]/60">
        <input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} /> Override (audit-logged)
      </label>
      <button onClick={() => m.mutate()} disabled={!next || m.isPending}
        className="mt-3 w-full rounded-full bg-[#ad8154] text-[#fffaf5] px-4 py-2 text-xs tracking-[0.3em] uppercase disabled:opacity-40">
        {m.isPending ? "…" : "Change status"}
      </button>
      {(m.isError || confirmBooking.isError) && (
        <p className="mt-2 text-xs text-[#b86d74]">
          {((m.error || confirmBooking.error) as Error)?.message ||
            "Could not update booking status."}
        </p>
      )}
      {(m.isSuccess || confirmBooking.isSuccess) && (
        <p className="mt-2 text-xs text-[#5f7a67]">Booking status updated.</p>
      )}
    </Card>
  );
}

function ContactCard({ b }: { b: any }) {
  const phone = b.contact_phone.replace(/[^\d]/g, "");
  return (
    <Card title="Contact">
      <div className="space-y-2">
        <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer"
          className="block text-center rounded-full bg-[#ad8154] text-[#fffaf5] py-2 text-xs tracking-[0.3em] uppercase">
          WhatsApp
        </a>
        <a href={`tel:${b.contact_phone}`}
          className="block text-center rounded-full border border-[#7b6250]/18 py-2 text-xs tracking-[0.3em] uppercase">
          Call
        </a>
        {b.contact_email && (
          <a href={`mailto:${b.contact_email}`}
            className="block text-center rounded-full border border-[#7b6250]/18 py-2 text-xs tracking-[0.3em] uppercase">
            Email
          </a>
        )}
        {b.tracking_token && (
          <button
            onClick={() => {
              const url = `${window.location.origin}/booking/${b.tracking_token}`;
              navigator.clipboard?.writeText(url);
            }}
            className="w-full text-center rounded-full border border-[#7b6250]/18 py-2 text-xs tracking-[0.3em] uppercase text-[#4f4036]/80"
          >
            Copy tracking link
          </button>
        )}
      </div>
    </Card>
  );
}

function ArtistCard({ bookingId, assignments, onSaved }: { bookingId: string; assignments: any[]; onSaved: () => void }) {
  const [name, setName] = useState("");
  const fn = useServerFn(assignArtist);
  const m = useMutation({
    mutationFn: () => fn({ data: { booking_id: bookingId, artist_name: name, is_primary: true } }),
    onSuccess: () => { setName(""); onSaved(); },
  });
  return (
    <Card title="Artist">
      {assignments.length === 0 && <p className="text-sm text-[#655347]/60">Not assigned yet.</p>}
      {assignments.map((a: any) => (
        <div key={a.id} className="text-sm">
          <span className="text-[#a97d54]">{a.artist_name}</span>
          {a.is_primary && <span className="ml-2 text-[0.6rem] tracking-[0.2em] uppercase text-[#655347]/50">Primary</span>}
        </div>
      ))}
      <div className="mt-3 flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Artist name"
          className="flex-1 rounded-lg bg-white/82 border border-[#7b6250]/14 px-3 py-2 text-sm" />
        <button onClick={() => m.mutate()} disabled={!name.trim() || m.isPending}
          className="rounded-full bg-[#ad8154] text-[#fffaf5] px-3 py-2 text-xs tracking-[0.2em] uppercase disabled:opacity-40">
          Assign
        </button>
      </div>
    </Card>
  );
}

function ConflictsCard({ conflicts }: { conflicts: any[] }) {
  if (conflicts.length === 0) return null;
  return (
    <Card title="Same-day bookings">
      <div className="space-y-2">
        {conflicts.map((c: any) => (
          <Link key={c.id} to="/admin/bookings/$id" params={{ id: c.id }}
            className="block rounded-lg border border-[#c89a69]/28 bg-[#f7eadb]/72 px-3 py-2 text-xs">
            <span className="font-mono text-[#a97d54]">{c.public_ref}</span> · {c.contact_full_name}
            {c.event_start_time && <span className="text-[#655347]/60"> · {c.event_start_time}</span>}
            <span className="ml-2 text-[#655347]/50">{statusLabel(c.status)}</span>
          </Link>
        ))}
      </div>
    </Card>
  );
}

function TimelineCard({ history }: { history: any[] }) {
  return (
    <Card title="Timeline">
      {history.length === 0 && <p className="text-sm text-[#655347]/60">No status changes yet.</p>}
      <ol className="space-y-3">
        {history.map((h: any) => (
          <li key={h.id} className="text-sm">
            <p className="text-[#2b211a]">
              {h.from_status ? `${statusLabel(h.from_status)} → ` : ""}
              <span className="text-[#a97d54]">{statusLabel(h.to_status)}</span>
            </p>
            <p className="text-[0.65rem] text-[#655347]/50">
              {new Date(h.created_at).toLocaleString()}{h.actor_label ? ` · ${h.actor_label}` : ""}
            </p>
            {h.reason && <p className="mt-1 text-xs text-[#655347]/60 whitespace-pre-wrap">{h.reason}</p>}
          </li>
        ))}
      </ol>
    </Card>
  );
}

function NotificationsCard({ notifications }: { notifications: any[] }) {
  const grouped = useMemo(() => notifications, [notifications]);
  return (
    <Card title="Notifications">
      {grouped.length === 0 && <p className="text-sm text-[#655347]/60">No messages queued.</p>}
      <div className="space-y-2">
        {grouped.map((n: any) => (
          <div key={n.id} className="flex items-center justify-between rounded-lg border border-[#7b6250]/8 px-3 py-2 text-xs">
            <div>
              <span className="uppercase tracking-[0.2em] text-[#655347]/60">{n.channel}</span>
              <span className="ml-2 text-[#2b211a]">{n.template_key}</span>
              <span className="ml-2 text-[#655347]/50">→ {n.recipient || "—"}</span>
            </div>
            <span className={`uppercase text-[0.55rem] tracking-[0.2em] ${stateColor(n.state)}`}>{n.state}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function stateColor(s: string) {
  switch (s) {
    case "sent": return "text-[#5f7a67]";
    case "failed": return "text-[#b86d74]";
    case "queued": return "text-[#a1784f]";
    case "skipped": return "text-[#655347]/50";
    default: return "text-[#5f4d40]/70";
  }
}

function RescheduleCard({
  bookingId,
  currentDate,
  currentTime,
  reschedules,
  onSaved,
}: {
  bookingId: string;
  currentDate: string;
  currentTime: string | null;
  reschedules: any[];
  onSaved: () => void;
}) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [reason, setReason] = useState("");
  const fn = useServerFn(rescheduleBooking);
  const m = useMutation({
    mutationFn: () =>
      fn({
        data: {
          id: bookingId,
          new_event_date: date,
          new_event_start_time: time || undefined,
          reason: reason || undefined,
        },
      }),
    onSuccess: () => {
      setDate(""); setTime(""); setReason("");
      onSaved();
    },
  });

  return (
    <Card title="Reschedule">
      <p className="text-xs text-[#655347]/60">
        Current: <span className="text-[#2b211a]">{currentDate}{currentTime ? ` · ${currentTime}` : ""}</span>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white"
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="rounded-xl border border-[#7b6250]/12 bg-white/82 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35 focus:bg-white"
        />
      </div>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        rows={2}
        placeholder="Customer-safe reason (optional)"
        className="mt-3 w-full rounded-lg bg-white/82 border border-[#7b6250]/14 px-3 py-2 text-sm"
      />
      <button
        onClick={() => m.mutate()}
        disabled={!date || m.isPending}
        className="mt-3 w-full rounded-full bg-[#ad8154] text-[#fffaf5] px-4 py-2 text-xs tracking-[0.3em] uppercase disabled:opacity-40"
      >
        {m.isPending ? "…" : "Reschedule"}
      </button>
      {m.isError && <p className="mt-2 text-xs text-[#b86d74]">{(m.error as Error).message}</p>}
      {reschedules.length > 0 && (
        <div className="mt-4 pt-4 border-t border-[#7b6250]/8">
          <p className="text-[0.55rem] tracking-[0.3em] uppercase text-[#655347]/50 mb-2">History</p>
          <ul className="space-y-1 text-xs text-[#5f4d40]/70">
            {reschedules.map((r) => (
              <li key={r.id}>
                <span className="line-through text-[#655347]/45">{r.previous_event_date}{r.previous_event_start_time ? ` ${r.previous_event_start_time}` : ""}</span>
                {" → "}
                <span className="text-[#a97d54]">{r.new_event_date}{r.new_event_start_time ? ` ${r.new_event_start_time}` : ""}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
