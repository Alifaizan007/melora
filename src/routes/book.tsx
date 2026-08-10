import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { submitBookingRequest } from "@/lib/bookings.functions";
import { EVENT_TYPES, SERVICE_OPTIONS, todayISO } from "@/lib/booking-shared";
import { MeloraNav } from "@/components/melora/MeloraNav";
import { MeloraFooter } from "@/components/melora/MeloraFooter";
import { videos } from "@/components/melora/videos";

export const Route = createFileRoute("/book")({
  head: () => ({
    meta: [
      { title: "Book Bridal & Occasion Makeup — Melora Luxe" },
      {
        name: "description",
        content:
          "Share your occasion, date and location with Melora Luxe. Manisha personally reviews every enquiry and replies with availability and next steps.",
      },
      { property: "og:title", content: "Reserve Your Date — Melora Luxe" },
      {
        property: "og:description",
        content: "Bridal, occasion and destination makeup enquiries with Manisha Kumari — based in Haridwar and available across India.",
      },
      { name: "robots", content: "index,follow" },
    ],
  }),
  component: BookPage,
});

type FormState = {
  service_slugs: string[];
  event_type: string;
  event_date: string;
  event_start_time: string;
  ready_by_time: string;
  party_size: number;
  location_type: "studio" | "client_venue";
  city: string;
  state: string;
  venue_name: string;
  venue_address: string;
  is_outstation: boolean;
  contact_full_name: string;
  contact_phone: string;
  contact_email: string;
  contact_instagram: string;
  preferred_contact: "whatsapp" | "phone" | "email";
  look_notes: string;
  outfit_palette: string;
  special_requirements: string;
  consent_privacy: boolean;
  consent_updates: boolean;
  hp_field: string;
};

const INITIAL: FormState = {
  service_slugs: [],
  event_type: "",
  event_date: "",
  event_start_time: "",
  ready_by_time: "",
  party_size: 1,
  location_type: "studio",
  city: "",
  state: "Uttarakhand",
  venue_name: "",
  venue_address: "",
  is_outstation: false,
  contact_full_name: "",
  contact_phone: "",
  contact_email: "",
  contact_instagram: "",
  preferred_contact: "whatsapp",
  look_notes: "",
  outfit_palette: "",
  special_requirements: "",
  consent_privacy: false,
  consent_updates: false,
  hp_field: "",
};

const STEPS = [
  { key: "occasion", label: "Your Occasion" },
  { key: "location", label: "Where We’ll Meet" },
  { key: "contact", label: "Your Details" },
  { key: "details", label: "Final Notes" },
] as const;

function BookPage() {
  const navigate = useNavigate();
  const submit = useServerFn(submitBookingRequest);
  const [menuOpen, setMenuOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const toggleService = (slug: string) =>
    setForm((f) => ({
      ...f,
      service_slugs: f.service_slugs.includes(slug)
        ? f.service_slugs.filter((s) => s !== slug)
        : [...f.service_slugs, slug],
    }));

  const canAdvance = useMemo(() => {
    if (step === 0)
      return (
        form.service_slugs.length > 0 &&
        form.event_type.length > 1 &&
        form.event_date.length === 10 &&
        form.party_size >= 1
      );
    if (step === 1)
      return (
        form.location_type.length > 0 &&
        form.city.trim().length > 1 &&
        (form.location_type === "studio" ||
          (form.venue_name.trim().length > 1 && form.venue_address.trim().length > 4))
      );
    if (step === 2)
      return (
        form.contact_full_name.trim().length > 1 &&
        /^[+\d\s\-()]{6,20}$/.test(form.contact_phone)
      );
    if (step === 3) return form.consent_privacy;
    return false;
  }, [step, form]);

  const next = () => {
    if (!canAdvance) {
      setError("Please complete the highlighted fields.");
      return;
    }
    setError(null);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };
  const back = () => setStep((s) => Math.max(0, s - 1));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canAdvance) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await submit({
        data: {
          service_slugs: form.service_slugs as ("bridal" | "party" | "hd" | "airbrush" | "makeover")[],
          event_type: form.event_type,
          event_date: form.event_date,
          event_start_time: form.event_start_time,
          ready_by_time: form.ready_by_time,
          party_size: form.party_size,
          location_type: form.location_type,
          city: form.city,
          state: form.state,
          venue_name: form.venue_name,
          venue_address: form.venue_address,
          is_outstation: form.is_outstation,
          contact_full_name: form.contact_full_name,
          contact_phone: form.contact_phone,
          contact_email: form.contact_email,
          contact_instagram: form.contact_instagram,
          preferred_contact: form.preferred_contact,
          look_notes: form.look_notes,
          outfit_palette: form.outfit_palette,
          special_requirements: form.special_requirements,
          reference_paths: [],
          consent_privacy: form.consent_privacy as true,
          consent_updates: form.consent_updates,
          hp_field: form.hp_field,
        },
      });
      navigate({ to: "/booking/$token", params: { token: res.tracking_token } });
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again or WhatsApp us directly."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-obsidian text-ivory">
      <MeloraNav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <section className="relative pt-32 pb-16 md:pt-40 md:pb-24 px-4 md:px-10">
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-25"
          src={videos.hero}
          autoPlay
          muted
          loop
          playsInline
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/95 to-obsidian" />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="text-[0.68rem] tracking-[0.4em] uppercase text-champagne/80">
            Bridal · Occasion · Destination
          </p>
          <h1 className="mt-6 font-serif text-4xl md:text-6xl leading-[1.05]">
            Tell us about your celebration
          </h1>
          <p className="mt-4 text-ivory/70 max-w-xl mx-auto text-sm md:text-base">
            Share your date, location and the look you have in mind. Manisha personally reviews every enquiry and replies with availability and the next steps.
          </p>
          <p className="mt-3 text-[0.68rem] tracking-[0.16em] uppercase text-champagne/60">
            Based in Haridwar · Destination bookings available across India
          </p>
        </div>
      </section>

      <section className="relative px-4 md:px-10 pb-24">
        <div className="mx-auto max-w-3xl">
          {/* Stepper */}
          <ol className="flex items-center justify-between mb-10 text-[0.6rem] tracking-[0.3em] uppercase">
            {STEPS.map((s, i) => (
              <li key={s.key} className="flex-1 text-center">
                <div className="flex items-center justify-center gap-2">
                  <span
                    className={`h-6 w-6 rounded-full grid place-items-center border ${
                      i <= step
                        ? "bg-champagne text-obsidian border-champagne"
                        : "border-ivory/25 text-ivory/50"
                    }`}
                  >
                    {i + 1}
                  </span>
                </div>
                <p
                  className={`mt-2 ${
                    i <= step ? "text-ivory" : "text-ivory/40"
                  } hidden sm:block`}
                >
                  {s.label}
                </p>
              </li>
            ))}
          </ol>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-ivory/12 bg-obsidian/60 backdrop-blur-lg p-6 md:p-10 space-y-8"
            noValidate
          >
            {/* Honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={form.hp_field}
              onChange={(e) => setField("hp_field", e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

            {step === 0 && (
              <div className="space-y-6">
                <Field label="Makeup services (choose one or more)">
                  <div className="flex flex-wrap gap-2">
                    {SERVICE_OPTIONS.map((s) => {
                      const on = form.service_slugs.includes(s.slug);
                      return (
                        <button
                          key={s.slug}
                          type="button"
                          onClick={() => toggleService(s.slug)}
                          className={`px-4 py-2 rounded-full text-xs tracking-[0.2em] uppercase border transition ${
                            on
                              ? "bg-champagne text-obsidian border-champagne"
                              : "border-ivory/20 text-ivory/70 hover:border-champagne/60"
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </Field>

                <div className="grid md:grid-cols-2 gap-6">
                  <Field label="Occasion">
                    <select
                      value={form.event_type}
                      onChange={(e) => setField("event_type", e.target.value)}
                      className={inputCls}
                    >
                      <option value="">Select…</option>
                      {EVENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Your date">
                    <input
                      type="date"
                      min={todayISO()}
                      value={form.event_date}
                      onChange={(e) => setField("event_date", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Event starts at (optional)">
                    <input
                      type="time"
                      value={form.event_start_time}
                      onChange={(e) => setField("event_start_time", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="I need to be ready by (optional)">
                    <input
                      type="time"
                      value={form.ready_by_time}
                      onChange={(e) => setField("ready_by_time", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="How many people need makeup?">
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={form.party_size}
                      onChange={(e) =>
                        setField("party_size", Math.max(1, Number(e.target.value) || 1))
                      }
                      className={inputCls}
                    />
                  </Field>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <Field label="Where would you like Manisha to get you ready?">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { v: "studio", t: "At the Melora studio · Haridwar" },
                      { v: "client_venue", t: "At my venue / home" },
                    ].map((o) => (
                      <button
                        key={o.v}
                        type="button"
                        onClick={() => setField("location_type", o.v as "studio" | "client_venue")}
                        className={`px-4 py-3 rounded-xl text-sm border transition text-left ${
                          form.location_type === o.v
                            ? "bg-champagne/10 border-champagne text-ivory"
                            : "border-ivory/15 text-ivory/70 hover:border-champagne/50"
                        }`}
                      >
                        {o.t}
                      </button>
                    ))}
                  </div>
                </Field>
                <div className="grid md:grid-cols-2 gap-6">
                  <Field label="City">
                    <input
                      value={form.city}
                      onChange={(e) => setField("city", e.target.value)}
                      className={inputCls}
                      placeholder="Haridwar"
                    />
                  </Field>
                  <Field label="State">
                    <input
                      value={form.state}
                      onChange={(e) => setField("state", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                </div>
                {form.location_type === "client_venue" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    <Field label="Venue name">
                      <input
                        value={form.venue_name}
                        onChange={(e) => setField("venue_name", e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Venue address">
                      <input
                        value={form.venue_address}
                        onChange={(e) => setField("venue_address", e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                  </div>
                )}
                <label className="flex items-center gap-3 text-sm text-ivory/70">
                  <input
                    type="checkbox"
                    checked={form.is_outstation}
                    onChange={(e) => setField("is_outstation", e.target.checked)}
                    className="h-4 w-4 accent-champagne"
                  />
                  This is an outstation booking — travel and accommodation are borne by the client.
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <Field label="Your full name">
                    <input
                      value={form.contact_full_name}
                      onChange={(e) => setField("contact_full_name", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Phone number (WhatsApp preferred)">
                    <input
                      value={form.contact_phone}
                      onChange={(e) => setField("contact_phone", e.target.value)}
                      className={inputCls}
                      placeholder="+91 …"
                      inputMode="tel"
                    />
                  </Field>
                  <Field label="Email address (optional)">
                    <input
                      type="email"
                      value={form.contact_email}
                      onChange={(e) => setField("contact_email", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                  <Field label="Instagram (optional)">
                    <input
                      value={form.contact_instagram}
                      onChange={(e) => setField("contact_instagram", e.target.value)}
                      className={inputCls}
                      placeholder="@handle"
                    />
                  </Field>
                </div>
                <Field label="How should Manisha contact you?">
                  <div className="flex flex-wrap gap-2">
                    {(["whatsapp", "phone", "email"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setField("preferred_contact", v)}
                        className={`px-4 py-2 rounded-full text-xs tracking-[0.2em] uppercase border transition ${
                          form.preferred_contact === v
                            ? "bg-champagne text-obsidian border-champagne"
                            : "border-ivory/20 text-ivory/70 hover:border-champagne/60"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <Field label="Tell us about the look you have in mind (optional)">
                  <textarea
                    rows={4}
                    value={form.look_notes}
                    onChange={(e) => setField("look_notes", e.target.value)}
                    className={inputCls}
                    placeholder="Soft glam, dewy skin, defined eyes, natural finish…"
                    maxLength={1200}
                  />
                </Field>
                <div className="grid md:grid-cols-2 gap-6">
                  <Field label="Outfit / colour palette (optional)">
                    <input
                      value={form.outfit_palette}
                      onChange={(e) => setField("outfit_palette", e.target.value)}
                      className={inputCls}
                      placeholder="Ivory lehenga, rose-gold jewellery"
                    />
                  </Field>
                  <Field label="Allergies, skin sensitivities or special requests (optional)">
                    <input
                      value={form.special_requirements}
                      onChange={(e) => setField("special_requirements", e.target.value)}
                      className={inputCls}
                    />
                  </Field>
                </div>
                <div className="rounded-2xl border border-ivory/12 bg-obsidian/40 p-5 space-y-3">
                  <label className="flex items-start gap-3 text-sm text-ivory/80">
                    <input
                      type="checkbox"
                      checked={form.consent_privacy}
                      onChange={(e) => setField("consent_privacy", e.target.checked)}
                      className="mt-1 h-4 w-4 accent-champagne"
                    />
                    <span>
                      I agree to Melora Luxe's{" "}
                      <Link to="/privacy" className="underline decoration-champagne">
                        privacy policy
                      </Link>{" "}
                      and{" "}
                      <Link to="/booking-policy" className="underline decoration-champagne">
                        booking policy
                      </Link>
                      .
                    </span>
                  </label>
                  <label className="flex items-start gap-3 text-sm text-ivory/60">
                    <input
                      type="checkbox"
                      checked={form.consent_updates}
                      onChange={(e) => setField("consent_updates", e.target.checked)}
                      className="mt-1 h-4 w-4 accent-champagne"
                    />
                    <span>
                      Send me occasional Melora Luxe updates (optional).
                    </span>
                  </label>
                </div>
              </div>
            )}

            {error && (
              <p className="text-sm text-red-300 border border-red-400/30 bg-red-900/10 rounded-md p-3">
                {error}
              </p>
            )}

            {form.is_outstation && (
              <p className="rounded-xl border border-champagne/15 bg-champagne/5 px-4 py-3 text-xs leading-5 text-ivory/60">
                For outstation bookings, travel and accommodation are arranged and paid for by the client.
              </p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-ivory/10">
              <button
                type="button"
                onClick={back}
                disabled={step === 0 || submitting}
                className="text-xs tracking-[0.3em] uppercase text-ivory/60 disabled:opacity-30 hover:text-ivory"
              >
                ← Back
              </button>
              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={next}
                  className="rounded-full bg-champagne text-obsidian px-8 py-3 text-xs tracking-[0.3em] uppercase disabled:opacity-50"
                  disabled={!canAdvance}
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || !canAdvance}
                  className="rounded-full bg-champagne text-obsidian px-8 py-3 text-xs tracking-[0.3em] uppercase disabled:opacity-50"
                >
                  {submitting ? "Sending…" : "Send My Enquiry"}
                </button>
              )}
            </div>
          </form>

          <p className="mt-6 text-center text-xs text-ivory/50">
            Prefer to speak directly?{" "}
            <a
              className="underline decoration-champagne"
              href="https://wa.me/918125867716"
              target="_blank"
              rel="noreferrer"
            >
              Message Manisha on WhatsApp
            </a>
            .
          </p>
        </div>
      </section>

      <MeloraFooter />
    </main>
  );
}

const inputCls =
  "w-full rounded-xl bg-obsidian/50 border border-ivory/15 px-4 py-3 text-sm text-ivory placeholder:text-ivory/30 focus:border-champagne focus:outline-none focus:ring-1 focus:ring-champagne/40 transition";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-[0.62rem] tracking-[0.3em] uppercase text-ivory/60 mb-2">
        {label}
      </span>
      {children}
    </label>
  );
}
