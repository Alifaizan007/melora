import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { lookupBookingByRefAndPhone, type CustomerBookingView } from "@/lib/bookings.functions";
import { MeloraNav } from "@/components/melora/MeloraNav";
import { MeloraFooter } from "@/components/melora/MeloraFooter";
import { brand } from "@/components/melora/videos";

export const Route = createFileRoute("/track")({
  head: () => ({
    meta: [
      { title: "Track Your Booking — Melora Luxe" },
      {
        name: "description",
        content:
          "Track your Melora Luxe booking status using your booking reference and registered phone number.",
      },
      { property: "og:title", content: "Track My Booking — Melora Luxe" },
      {
        property: "og:description",
        content: "Follow your Melora Luxe booking from enquiry to confirmation and any schedule updates.",
      },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: TrackPage,
});

/* ---------- customer-friendly status meta ---------- */

type StatusKey =
  | "pending"
  | "confirmed"
  | "rescheduled"
  | "completed"
  | "cancelled";

function statusKeyFor(raw: string): StatusKey {
  const s = raw.toLowerCase();
  if (["completed", "archived"].includes(s)) return "completed";
  if (["cancelled", "declined"].includes(s)) return "cancelled";
  if (["rescheduled", "reschedule_requested"].includes(s)) return "rescheduled";
  if (
    ["confirmed", "assigned_artist", "advance_received", "awaiting_advance"].includes(s)
  )
    return "confirmed";
  return "pending";
}

const STATUS_META: Record<
  StatusKey,
  { title: string; message: string; tone: string }
> = {
  pending: {
    title: "Your Enquiry Has Been Received",
    message:
      "Your enquiry is with Melora Luxe and is awaiting confirmation from Manisha.",
    tone: "text-[#9b744f] border-[#b98a60]/22 bg-[#f3e4d7]/72",
  },
  confirmed: {
    title: "Your Date Is Confirmed",
    message: "Your Melora Luxe booking is confirmed. Your date is now reserved.",
    tone: "text-[#52705d] border-[#7da188]/22 bg-[#edf4ef]/82",
  },
  rescheduled: {
    title: "Your Booking Schedule Has Changed",
    message: "Your booking has been updated with a new schedule. Please review the details below.",
    tone: "text-[#9a7048] border-[#c89a69]/24 bg-[#f7eadb]/82",
  },
  completed: {
    title: "Your Melora Experience Is Complete",
    message: "Thank you for trusting Melora Luxe for your celebration.",
    tone: "text-[#6c5a4d] border-[#8b705d]/16 bg-white/58",
  },
  cancelled: {
    title: "Booking Cancelled",
    message:
      "This booking has been cancelled. You can contact Melora Luxe anytime to begin a new enquiry.",
    tone: "text-[#a65f66] border-[#c98e94]/22 bg-[#fff1f2]/82",
  },
};

/* ---------- helpers ---------- */

function fmtDate(d: string) {
  try {
    return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return d;
  }
}
function fmtTime(t: string | null | undefined) {
  if (!t) return "Time to be confirmed";
  const [h, m] = t.split(":");
  const hh = parseInt(h, 10);
  const suffix = hh >= 12 ? "PM" : "AM";
  const disp = ((hh + 11) % 12) + 1;
  return `${disp}:${m} ${suffix}`;
}
function fmtDateTime(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

/* ---------- page ---------- */

function TrackPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [ref, setRef] = useState("");
  const [phone, setPhone] = useState("");
  const [booking, setBooking] = useState<CustomerBookingView | null>(null);
  const [notFound, setNotFound] = useState(false);
  const lookup = useServerFn(lookupBookingByRefAndPhone);

  const m = useMutation({
    mutationFn: () => lookup({ data: { public_ref: ref, phone } }),
    onSuccess: (data) => {
      if (!data) {
        setBooking(null);
        setNotFound(true);
      } else {
        setBooking(data);
        setNotFound(false);
      }
    },
    onError: () => {
      setBooking(null);
      setNotFound(true);
    },
  });

  const refresh = () => m.mutate();

  return (
    <main className="min-h-screen bg-[#f8f2eb] text-[#2b211a]">
      <MeloraNav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <section className="relative overflow-hidden px-4 pb-20 pt-32 md:px-10 md:pb-24 md:pt-40">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-[14rem] top-[6rem] h-[34rem] w-[34rem] rounded-full opacity-70 blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(255,255,255,.98), rgba(239,217,199,.48) 46%, transparent 72%)" }} />
          <div className="absolute -right-[16rem] bottom-[4rem] h-[36rem] w-[36rem] rounded-full opacity-55 blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(236,194,187,.38), rgba(242,220,203,.16) 50%, transparent 72%)" }} />
          <div className="absolute inset-0 opacity-[0.09]"
            style={{ backgroundImage: "linear-gradient(rgba(90,67,51,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(90,67,51,.05) 1px, transparent 1px)", backgroundSize: "90px 90px" }} />
        </div>
        <div className="relative mx-auto max-w-4xl">
          <p className="text-[0.62rem] tracking-[0.4em] uppercase text-[#a07855]">
            Track My Booking
          </p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl font-light leading-[1.02] tracking-[-0.035em] text-[#2b211a] md:text-6xl">
            Your booking, clearly updated.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[#6c594b]/68 md:text-base">
            Enter your booking reference and the phone number used for your enquiry. You’ll see the latest status here as Manisha reviews, confirms or updates your booking.
          </p>

          {!booking && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                m.mutate();
              }}
              className="mt-10 space-y-5 rounded-[2rem] border border-white/70 bg-white/58 p-6 shadow-[0_28px_90px_rgba(78,52,36,.10),inset_0_0_0_1px_rgba(255,255,255,.5)] backdrop-blur-2xl md:p-9"
              noValidate
            >
              <div>
                <label className="text-[0.56rem] tracking-[0.32em] uppercase text-[#7b6555]/65">
                  Booking Reference
                </label>
                <input
                  value={ref}
                  onChange={(e) => setRef(e.target.value)}
                  placeholder="ML-2026-00001"
                  autoComplete="off"
                  spellCheck={false}
                  className="mt-2 min-h-[50px] w-full rounded-[1rem] border border-[#7b6250]/10 bg-white/68 px-4 py-3.5 font-mono uppercase tracking-wider text-[#2b211a] outline-none shadow-[0_10px_28px_rgba(72,48,33,.04)] transition-all focus:border-[#b6885e]/45 focus:bg-white focus:shadow-[0_0_0_4px_rgba(182,136,94,.08)]"
                />
              </div>
              <div>
                <label className="text-[0.56rem] tracking-[0.32em] uppercase text-[#7b6555]/65">
                  Registered Phone Number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98765 43210"
                  inputMode="tel"
                  autoComplete="tel"
                  className="mt-2 min-h-[50px] w-full rounded-[1rem] border border-[#7b6250]/10 bg-white/68 px-4 py-3.5 text-[#2b211a] outline-none shadow-[0_10px_28px_rgba(72,48,33,.04)] transition-all focus:border-[#b6885e]/45 focus:bg-white focus:shadow-[0_0_0_4px_rgba(182,136,94,.08)]"
                />
                <p className="mt-2 text-[0.65rem] text-[#6d594b]/45">
                  Use the same phone number you shared with your enquiry. Country code is optional.
                </p>
              </div>

              {notFound && !m.isPending && (
                <div className="rounded-[1rem] border border-[#c98e94]/22 bg-[#fff1f2]/82 p-4">
                  <p className="text-sm font-medium text-[#a65f66]">
                    We couldn't find a matching booking.
                  </p>
                  <p className="mt-1 text-xs text-[#8f6166]/70">
                    Double-check your booking reference and phone number, then try again.
                  </p>
                </div>
              )}

              <button
                type="submit"
                disabled={m.isPending || ref.trim().length < 4 || phone.trim().length < 4}
                className="min-h-[52px] w-full rounded-full bg-[#251b16] px-8 py-4 text-[0.68rem] tracking-[0.32em] uppercase text-[#faf5ee] shadow-[0_15px_38px_rgba(47,31,21,.15)] transition-all hover:-translate-y-px hover:bg-[#ad8154] disabled:opacity-50"
              >
                {m.isPending ? "Looking up…" : "View My Booking"}
              </button>

              <p className="text-center text-[0.65rem] text-[#6d594b]/45">
                Need help?{" "}
                <a
                  href={brand.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#a97d54] underline decoration-[#a97d54]/35 underline-offset-4"
                >
                  Message Manisha on WhatsApp
                </a>
              </p>
            </form>
          )}

          {booking && (
            <BookingView
              booking={booking}
              onReset={() => {
                setBooking(null);
                setRef("");
                setPhone("");
                setNotFound(false);
              }}
              onRefresh={refresh}
              refreshing={m.isPending}
            />
          )}
        </div>
      </section>

      <MeloraFooter />
    </main>
  );
}

/* ---------- booking view ---------- */

function BookingView({
  booking,
  onReset,
  onRefresh,
  refreshing,
}: {
  booking: CustomerBookingView;
  onReset: () => void;
  onRefresh: () => void;
  refreshing: boolean;
}) {
  const key = statusKeyFor(booking.status);
  const meta = STATUS_META[key];
  const latestReschedule = booking.reschedules[0] ?? null;

  const waMsg = encodeURIComponent(
    `Hello Melora Luxe,\n\nI need assistance regarding my booking.\nBooking Reference: ${booking.public_ref}`,
  );
  const waHref = `${brand.whatsappUrl.split("?")[0]}?text=${waMsg}`;

  return (
    <div className="mt-10 space-y-6">
      {/* Header card */}
      <div className={`rounded-3xl border ${meta.tone} p-6 md:p-10`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[0.56rem] tracking-[0.34em] uppercase text-[#6d594b]/48">
              Booking Reference
            </p>
            <p className="mt-2 font-mono text-2xl tracking-wider text-[#a97d54] md:text-3xl">
              {booking.public_ref}
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-current px-4 py-2 text-[0.62rem] tracking-[0.35em] uppercase">
            {key}
          </span>
        </div>
        <h2 className="mt-6 font-serif text-3xl font-light leading-tight text-[#2b211a] md:text-4xl">
          {meta.title}
        </h2>
        <p className="mt-3 max-w-xl text-[#6c594b]/70">{meta.message}</p>

        {key === "rescheduled" && latestReschedule && (
          <div className="mt-8 grid gap-4 md:grid-cols-[1fr_auto_1fr] items-center">
            <div className="rounded-[1.3rem] border border-[#7c6350]/10 bg-white/54 p-5">
              <p className="text-[0.54rem] tracking-[0.32em] uppercase text-[#6d594b]/45">
                Previous Schedule
              </p>
              <p className="mt-3 text-[#5f4d40]/72 line-through decoration-[#7b6554]/25">
                {fmtDate(latestReschedule.previous_event_date)}
              </p>
              <p className="text-sm text-[#6d594b]/55 line-through decoration-[#7b6554]/25">
                {fmtTime(latestReschedule.previous_event_start_time)}
              </p>
            </div>
            <div className="text-center text-xl text-[#a97d54] md:text-2xl">↓</div>
            <div className="rounded-[1.3rem] border border-[#c89a69]/24 bg-[#f7eadb]/82 p-5">
              <p className="text-[0.54rem] tracking-[0.32em] uppercase text-[#9a7048]/80">
                New Schedule
              </p>
              <p className="mt-3 font-serif text-2xl text-[#2b211a]">
                {fmtDate(latestReschedule.new_event_date)}
              </p>
              <p className="text-sm text-[#a97d54]">
                {fmtTime(latestReschedule.new_event_start_time)}
              </p>
            </div>
            {latestReschedule.reason && (
              <p className="border-l-2 border-[#c89a69]/30 pl-4 text-sm italic text-[#6c594b]/68 md:col-span-3">
                {latestReschedule.reason}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="rounded-[2rem] border border-white/68 bg-white/56 p-6 shadow-[0_24px_72px_rgba(78,52,36,.08)] backdrop-blur-2xl md:p-10">
        <p className="text-[0.56rem] tracking-[0.32em] uppercase text-[#6d594b]/48">
          Your booking details
        </p>
        <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-y-5 gap-x-8 text-sm">
          <Item k="Name" v={booking.contact_full_name} />
          <Item k="Occasion" v={booking.event_type} />
          <Item k="Event date" v={fmtDate(booking.event_date)} highlight />
          <Item k="Preferred time" v={fmtTime(booking.event_start_time)} />
          <Item k="Party size" v={String(booking.party_size)} />
          <Item
            k="Location"
            v={booking.location_type === "studio" ? "Melora Studio" : "Client venue"}
          />
          <Item k="City" v={booking.city} />
          {booking.venue_name && <Item k="Venue" v={booking.venue_name} />}
          {booking.venue_address && (
            <div className="sm:col-span-2">
              <Item k="Venue address" v={booking.venue_address} />
            </div>
          )}
          {booking.services.length > 0 && (
            <div className="sm:col-span-2">
              <p className="text-[0.56rem] tracking-[0.32em] uppercase text-[#6d594b]/45">
                Services
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {booking.services.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-[#7b6250]/12 bg-white/44 px-3 py-1 text-xs text-[#5f4d40]/72"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}
        </dl>

        {booking.customer_visible_notes && (
          <p className="mt-6 border-l-2 border-[#b6885e] pl-4 text-sm italic text-[#6c594b]/70">
            {booking.customer_visible_notes}
          </p>
        )}

        <p className="mt-6 text-[0.58rem] tracking-[0.28em] uppercase text-[#6d594b]/36">
          Last updated {fmtDateTime(booking.updated_at)}
        </p>
      </div>

      {/* Booking timeline */}
      <Timeline booking={booking} />

      {/* Reschedule history */}
      {booking.reschedules.length > 1 && (
        <div className="rounded-[2rem] border border-white/68 bg-white/56 p-6 shadow-[0_24px_72px_rgba(78,52,36,.08)] backdrop-blur-2xl md:p-10">
          <p className="text-[0.6rem] tracking-[0.35em] uppercase text-ivory/55 mb-4">
            Reschedule history
          </p>
          <ol className="space-y-4 text-sm">
            {booking.reschedules.map((r, i) => (
              <li
                key={i}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[1.2rem] border border-[#7b6250]/10 bg-white/42 p-4"
              >
                <div>
                  <p className="text-ivory">
                    <span className="text-[#6d594b]/55 line-through decoration-[#7b6554]/25">
                      {fmtDate(r.previous_event_date)} · {fmtTime(r.previous_event_start_time)}
                    </span>
                    <span className="mx-2 text-[#a97d54]">→</span>
                    <span className="text-[#a97d54]">
                      {fmtDate(r.new_event_date)} · {fmtTime(r.new_event_start_time)}
                    </span>
                  </p>
                  {r.reason && (
                    <p className="mt-1 text-xs italic text-[#6d594b]/55">{r.reason}</p>
                  )}
                </div>
                <span className="text-[0.56rem] tracking-[0.28em] uppercase text-[#6d594b]/36">
                  {fmtDateTime(r.created_at)}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3">
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center rounded-full bg-[#251b16] px-6 py-3 text-[0.62rem] tracking-[0.3em] uppercase text-[#faf5ee] transition-all hover:-translate-y-px hover:bg-[#ad8154]"
        >
          Message Melora Luxe
        </a>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center rounded-full border border-[#765f4e]/14 bg-white/44 px-6 py-3 text-[0.62rem] tracking-[0.3em] uppercase text-[#5f4d40]/70 transition-all hover:border-[#b6885e]/30 hover:bg-white/72 hover:text-[#a97d54] disabled:opacity-50"
        >
          {refreshing ? "Refreshing…" : "Refresh Status"}
        </button>
        <button
          onClick={onReset}
          className="inline-flex items-center rounded-full border border-[#765f4e]/12 bg-white/38 px-6 py-3 text-[0.62rem] tracking-[0.3em] uppercase text-[#5f4d40]/58 transition-all hover:bg-white/68 hover:text-[#2b211a]"
        >
          Track Another Booking
        </button>
        <Link
          to="/"
          className="inline-flex items-center rounded-full border border-[#765f4e]/12 bg-white/38 px-6 py-3 text-[0.62rem] tracking-[0.3em] uppercase text-[#5f4d40]/58 transition-all hover:bg-white/68 hover:text-[#2b211a]"
        >
          Back to Website
        </Link>
      </div>
    </div>
  );
}

function Item({ k, v, highlight }: { k: string; v: string; highlight?: boolean }) {
  return (
    <div>
      <dt className="text-[0.56rem] tracking-[0.32em] uppercase text-[#6d594b]/45">{k}</dt>
      <dd className={`mt-1 ${highlight ? "font-serif text-lg text-[#a97d54]" : "text-[#2b211a]"}`}>
        {v}
      </dd>
    </div>
  );
}

/* ---------- timeline ---------- */

function Timeline({ booking }: { booking: CustomerBookingView }) {
  const key = statusKeyFor(booking.status);
  const rescheduled = booking.reschedules.length > 0;

  const steps: Array<{ label: string; done: boolean; sub?: string }> = [
    { label: "Enquiry Submitted", done: true, sub: fmtDateTime(booking.created_at) },
    {
      label: "Date Confirmed",
      done: ["confirmed", "rescheduled", "completed"].includes(key),
    },
  ];
  if (rescheduled) {
    const last = booking.reschedules[0];
    steps.push({
      label: "Schedule Updated",
      done: true,
      sub: `${fmtDate(last.new_event_date)} · ${fmtTime(last.new_event_start_time)}`,
    });
  }
  steps.push({
    label: "Event Scheduled",
    done: ["confirmed", "rescheduled", "completed"].includes(key),
    sub: `${fmtDate(booking.event_date)} · ${fmtTime(booking.event_start_time)}`,
  });
  steps.push({ label: "Completed", done: key === "completed" });

  if (key === "cancelled") {
    steps.push({ label: "Cancelled", done: true });
  }

  return (
    <div className="rounded-[2rem] border border-white/68 bg-white/56 p-6 shadow-[0_24px_72px_rgba(78,52,36,.08)] backdrop-blur-2xl md:p-10">
      <p className="mb-6 text-[0.56rem] tracking-[0.32em] uppercase text-[#6d594b]/48">
        Timeline
      </p>
      <ol className="space-y-5">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-4">
            <span
              className={`mt-1 h-5 w-5 shrink-0 rounded-full border ${
                s.done
                  ? "border-[#b5875d] bg-[#b5875d]"
                  : "border-[#7b6250]/20 bg-transparent"
              }`}
            />
            <div>
              <p
                className={`text-sm ${
                  s.done ? "text-[#2b211a]" : "text-[#6d594b]/42"
                }`}
              >
                {s.label}
              </p>
              {s.sub && (
                <p className="mt-0.5 text-[0.7rem] text-[#6d594b]/48">{s.sub}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
