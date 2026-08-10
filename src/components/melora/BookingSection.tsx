import { forwardRef, useEffect, useRef, useState } from "react";
import { z } from "zod";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useServerFn } from "@tanstack/react-start";
import { videos, brand } from "./videos";
import { submitBookingRequest } from "@/lib/bookings.functions";

gsap.registerPlugin(ScrollTrigger);

const OCCASION_TO_SERVICE: Record<
  string,
  "bridal" | "party" | "hd" | "airbrush" | "makeover"
> = {
  Bridal: "bridal",
  Engagement: "hd",
  Reception: "hd",
  "Sangeet / Cocktail": "party",
  "Party / Occasion": "party",
  "Editorial / Portrait": "makeover",
};

const schema = z.object({
  name: z.string().trim().min(2, "Please share your name").max(80),
  contact: z
    .string()
    .trim()
    .min(6, "A phone or WhatsApp helps us reach you")
    .max(20)
    .regex(/^[+\d\s\-()]{6,20}$/, "Enter a valid phone number"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email")
    .max(200)
    .optional()
    .or(z.literal("")),
  occasion: z.string().min(1, "Choose an occasion"),
  date: z.string().min(1, "Choose your date"),
  location: z
    .string()
    .trim()
    .min(2, "Please share a location")
    .max(120),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
});

const OCCASIONS = [
  "Bridal",
  "Engagement",
  "Reception",
  "Sangeet / Cocktail",
  "Party / Occasion",
  "Editorial / Portrait",
];

let savedScrollY = 0;

function lockBodyScroll() {
  savedScrollY = window.scrollY;
  document.body.style.position = "fixed";
  document.body.style.top = `-${savedScrollY}px`;
  document.body.style.left = "0";
  document.body.style.right = "0";
  document.body.style.width = "100%";
}

function unlockBodyScroll() {
  document.body.style.position = "";
  document.body.style.top = "";
  document.body.style.left = "";
  document.body.style.right = "";
  document.body.style.width = "";
  window.scrollTo(0, savedScrollY);
}

function todayLocalIso() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="text-[0.56rem] font-medium tracking-[0.28em] uppercase text-[#806958]/66">
      {children}
    </label>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  error?: string;
  className?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
};

const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  {
    label,
    name,
    type = "text",
    error,
    className,
    required,
    placeholder,
    autoComplete,
    inputMode,
  },
  ref,
) {
  return (
    <div className={className}>
      <FieldLabel>
        {label}
        {required && <span className="text-[#ac7f56]"> *</span>}
      </FieldLabel>

      <input
        ref={ref}
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={type === "date" ? "none" : inputMode}
        maxLength={type === "date" ? undefined : 200}
        min={type === "date" ? todayLocalIso() : undefined}
        onClick={(event) => {
          if (type === "date") {
            const input = event.currentTarget as HTMLInputElement & {
              showPicker?: () => void;
            };
            input.showPicker?.();
          }
        }}
        onFocus={(event) => {
          if (type === "date") {
            const input = event.currentTarget as HTMLInputElement & {
              showPicker?: () => void;
            };
            input.showPicker?.();
          }
        }}
        onKeyDown={(event) => {
          if (type === "date" && event.key !== "Tab") {
            event.preventDefault();
          }
        }}
        onPaste={(event) => {
          if (type === "date") event.preventDefault();
        }}
        onDrop={(event) => {
          if (type === "date") event.preventDefault();
        }}
        className="mt-2 min-h-[50px] w-full cursor-pointer rounded-[1rem] border border-[#7b6250]/10 bg-white/64 px-4 py-3.5 text-[#2b211a] outline-none shadow-[0_10px_28px_rgba(72,48,33,.04)] transition-all duration-300 placeholder:text-[#806b5b]/30 focus:border-[#b6885e]/45 focus:bg-white/88 focus:shadow-[0_0_0_4px_rgba(182,136,94,.08),0_16px_34px_rgba(72,48,33,.06)]"
      />

      {error && (
        <p className="mt-1.5 text-xs text-[#b55f66]">{error}</p>
      )}
    </div>
  );
});

export function BookingModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    publicRef: string;
    whatsappUrl: string;
  } | null>(null);

  const submit = useServerFn(submitBookingRequest);

  useEffect(() => {
    if (!open) return;

    lockBodyScroll();
    setResult(null);
    setSubmitError(null);
    setErrors({});

    gsap.fromTo(
      dialogRef.current,
      {
        opacity: 0,
        y: 28,
        scale: 0.985,
        filter: "blur(8px)",
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        duration: 0.48,
        ease: "power3.out",
      },
    );

    const timer = window.setTimeout(
      () => firstFieldRef.current?.focus(),
      200,
    );

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables =
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          );

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (
          event.shiftKey &&
          document.activeElement === first
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      unlockBodyScroll();
    };
  }, [open, onClose]);

  const onSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const raw = {
      name: String(formData.get("name") || "").trim(),
      contact: String(formData.get("contact") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      occasion: String(formData.get("occasion") || "").trim(),
      date: String(formData.get("date") || "").trim(),
      location: String(formData.get("location") || "").trim(),
      notes: String(formData.get("notes") || "").trim(),
    };

    const parsed = schema.safeParse(raw);

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};

      parsed.error.issues.forEach((issue) => {
        nextErrors[String(issue.path[0])] = issue.message;
      });

      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const service =
        OCCASION_TO_SERVICE[parsed.data.occasion] ?? "party";

      const response = await submit({
        data: {
          service_slugs: [service],
          event_type: parsed.data.occasion,
          event_date: parsed.data.date,
          event_start_time: "",
          ready_by_time: "",
          party_size: 1,
          location_type: "client_venue",
          city: parsed.data.location,
          state: "",
          venue_name: "",
          venue_address: "",
          is_outstation: false,
          contact_full_name: parsed.data.name,
          contact_phone: parsed.data.contact,
          contact_email: parsed.data.email || "",
          contact_instagram: "",
          preferred_contact: "whatsapp",
          look_notes: parsed.data.notes || "",
          outfit_palette: "",
          special_requirements: "",
          reference_paths: [],
          consent_privacy: true,
          consent_updates: false,
          hp_field: "",
        },
      });

      const message = [
        "Hello Melora Luxe,",
        "",
        `Booking Reference: ${response.public_ref}`,
        `Name: ${parsed.data.name}`,
        `Occasion: ${parsed.data.occasion}`,
        `Preferred Date: ${parsed.data.date}`,
        `Location: ${parsed.data.location}`,
        parsed.data.notes
          ? `Message: ${parsed.data.notes}`
          : null,
        "",
        `Contact: ${parsed.data.contact}`,
      ]
        .filter(Boolean)
        .join("\n");

      const whatsappUrl = `${brand.whatsappUrl}?text=${encodeURIComponent(
        message,
      )}`;

      setResult({
        publicRef: response.public_ref,
        whatsappUrl,
      });
    } catch (error) {
      console.error("Booking submit failed", error);

      setSubmitError(
        error instanceof Error
          ? error.message
          : "Could not send your enquiry. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center md:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Reserve your date"
    >
      {/* soft cinematic background */}
      <div className="absolute inset-0 overflow-hidden">

        <button
          aria-label="Close"
          onClick={onClose}
          className="absolute inset-0 bg-[#f1e4d8]/82 md:bg-[#f1e4d8]/72"
        />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 22% 24%, rgba(255,255,255,.88), transparent 35%), radial-gradient(circle at 78% 72%, rgba(234,192,183,.32), transparent 40%)",
          }}
        />
      </div>

      <div
        ref={dialogRef}
        className="relative z-10 max-h-[92svh] w-full overflow-y-auto rounded-t-[2rem] border border-white/70 text-[#2b211a] shadow-[0_38px_120px_rgba(70,45,30,.18)] md:mx-6 md:my-8 md:max-h-[90svh] md:max-w-4xl md:rounded-[2rem]"
        style={{
          paddingBottom: "env(safe-area-inset-bottom)",
          background:
            "linear-gradient(155deg, rgba(255,250,245,.94), rgba(244,232,221,.91))",
          backdropFilter: "none",
        }}
      >
        <div
          className="sticky top-0 z-10 flex items-center justify-between border-b border-[#765f4e]/10 px-6 py-5 md:px-9"
          style={{
            background:
              "linear-gradient(180deg, rgba(255,250,245,.97), rgba(255,250,245,.92))",
          }}
        >
          <div>
            <p className="text-[0.54rem] tracking-[0.34em] uppercase text-[#a27a55] md:text-[0.6rem]">
              Private Booking Request
            </p>
            <h3 className="mt-1.5 font-serif text-xl leading-tight text-[#2b211a] md:text-[1.75rem]">
              Reserve your Melora Luxe experience
            </h3>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#765f4e]/14 bg-white/52 text-[#5d4b3f]/70 transition-all duration-500 hover:rotate-90 hover:border-[#b4865c]/40 hover:bg-white hover:text-[#a97d54]"
          >
            ✕
          </button>
        </div>

        <div className="p-6 md:p-9">
          {result ? (
            <div className="py-8 text-center md:py-12">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#b68a62]/18 bg-white/65 shadow-[0_14px_36px_rgba(81,54,37,.06)]">
                <span className="font-serif text-2xl italic text-[#aa7f58]">
                  ✓
                </span>
              </div>

              <p className="mt-6 text-[0.58rem] tracking-[0.42em] uppercase text-[#a07855]">
                Booking Request Received
              </p>

              <p className="mt-3 font-serif text-3xl font-light text-[#2b211a] md:text-4xl">
                Your request has been received.
              </p>

              <p className="mt-5 text-sm text-[#6c594b]/68">
                Booking Reference{" "}
                <span className="ml-1 rounded-full border border-[#b58a60]/18 bg-white/66 px-3 py-1 font-mono tracking-wider text-[#a67b54]">
                  {result.publicRef}
                </span>
              </p>

              <p className="mx-auto mt-4 max-w-md text-xs leading-5 text-[#6d5a4d]/54">
                Save your booking reference. You can use it with your
                registered phone number to track your request at any
                time.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href="/track"
                  className="rounded-full bg-[#251b16] px-6 py-3 text-[0.62rem] tracking-[0.3em] uppercase text-[#faf5ee] shadow-[0_12px_32px_rgba(47,31,21,.14)] transition-all hover:-translate-y-px hover:bg-[#a97d54]"
                >
                  Track My Booking
                </a>

                <a
                  href={result.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#765f4e]/16 bg-white/48 px-6 py-3 text-[0.62rem] tracking-[0.3em] uppercase text-[#5f4d40]/72 transition-all hover:border-[#b58a61]/35 hover:bg-white hover:text-[#a97d54]"
                >
                  Continue on WhatsApp
                </a>

                <button
                  onClick={() => {
                    setResult(null);
                    onClose();
                  }}
                  className="rounded-full border border-[#765f4e]/12 px-6 py-3 text-[0.62rem] tracking-[0.3em] uppercase text-[#5f4d40]/55 transition-all hover:bg-white/50 hover:text-[#2b211a]"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="grid grid-cols-2 gap-x-5 gap-y-5"
              noValidate
            >
              <div className="col-span-2 pb-1">
                <p className="font-serif text-[1.55rem] font-light text-[#2b211a] md:text-[1.8rem]">
                  Tell us about your occasion
                </p>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-[#6c594b]/58">
                  Share a few details and our team will personally
                  confirm availability, timing and next steps.
                </p>
              </div>

              <div className="col-span-2 pt-1">
                <div className="flex items-center gap-3">
                  <span className="text-[0.5rem] tracking-[0.3em] uppercase text-[#a07955]">
                    Your Details
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#c49a73]/24 to-transparent" />
                </div>
              </div>

              <Field
                ref={firstFieldRef}
                label="Full Name"
                name="name"
                error={errors.name}
                className="col-span-2 md:col-span-1"
                required
                autoComplete="name"
              />

              <Field
                label="Phone or WhatsApp"
                name="contact"
                error={errors.contact}
                className="col-span-2 md:col-span-1"
                required
                autoComplete="tel"
                inputMode="tel"
              />

              <Field
                label="Email (optional)"
                name="email"
                type="email"
                error={errors.email}
                className="col-span-2 md:col-span-1"
                autoComplete="email"
                inputMode="email"
              />

              <div className="col-span-2 pt-2">
                <div className="flex items-center gap-3">
                  <span className="text-[0.5rem] tracking-[0.3em] uppercase text-[#a07955]">
                    Event Details
                  </span>
                  <span className="h-px flex-1 bg-gradient-to-r from-[#c49a73]/24 to-transparent" />
                </div>
              </div>

              <div className="col-span-2 md:col-span-1">
                <FieldLabel>
                  Occasion <span className="text-[#ac7f56]">*</span>
                </FieldLabel>

                <select
                  name="occasion"
                  required
                  defaultValue=""
                  className="mt-2 min-h-[50px] w-full rounded-[1rem] border border-[#7b6250]/10 bg-white/64 px-4 py-3.5 text-[#2b211a] outline-none shadow-[0_10px_28px_rgba(72,48,33,.04)] transition-all duration-300 focus:border-[#b6885e]/45 focus:bg-white/88 focus:shadow-[0_0_0_4px_rgba(182,136,94,.08),0_16px_34px_rgba(72,48,33,.06)]"
                >
                  <option value="" disabled>
                    Select an occasion
                  </option>

                  {OCCASIONS.map((occasion) => (
                    <option key={occasion} value={occasion}>
                      {occasion}
                    </option>
                  ))}
                </select>

                {errors.occasion && (
                  <p className="mt-1.5 text-xs text-[#b55f66]">
                    {errors.occasion}
                  </p>
                )}
              </div>

              <Field
                label="Preferred Date"
                name="date"
                type="date"
                error={errors.date}
                className="col-span-2 md:col-span-1"
                required
              />

              <Field
                label="Location"
                name="location"
                error={errors.location}
                className="col-span-2 md:col-span-1"
                required
                placeholder="City / Venue"
              />

              <div className="col-span-2">
                <FieldLabel>Message (optional)</FieldLabel>

                <textarea
                  name="notes"
                  rows={3}
                  maxLength={600}
                  className="mt-2 w-full resize-none rounded-[1rem] border border-[#7b6250]/10 bg-white/64 px-4 py-3.5 text-[#2b211a] outline-none shadow-[0_10px_28px_rgba(72,48,33,.04)] transition-all duration-300 placeholder:text-[#806b5b]/30 focus:border-[#b6885e]/45 focus:bg-white/88 focus:shadow-[0_0_0_4px_rgba(182,136,94,.08),0_16px_34px_rgba(72,48,33,.06)]"
                  placeholder="Outfit palette, timing, anything meaningful…"
                />
              </div>

              {submitError && (
                <div className="col-span-2 rounded-[1rem] border border-[#b7676c]/14 bg-[#fff4f4]/72 px-4 py-3">
                  <p className="text-sm text-[#a95058]">
                    {submitError}
                  </p>
                </div>
              )}

              <div className="col-span-2 mt-3 border-t border-[#765f4e]/10 pt-5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="group relative min-h-[54px] w-full overflow-hidden rounded-full bg-[#251b16] px-8 py-4 text-[0.66rem] font-medium tracking-[0.3em] uppercase text-[#faf5ee] shadow-[0_15px_38px_rgba(47,31,21,.15)] transition-all duration-500 hover:-translate-y-px hover:bg-[#ad8154] hover:shadow-[0_22px_52px_rgba(91,61,40,.20)] disabled:cursor-wait disabled:opacity-60"
                >
                  <span className="relative z-10">
                    {submitting
                      ? "Sending…"
                      : "Request Availability"}
                  </span>

                  <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
                </button>

                <p className="mt-4 text-center text-[0.54rem] tracking-[0.18em] uppercase text-[#6c594b]/40">
                  Private enquiry · Personal confirmation ·{" "}
                  {brand.email}
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function BookingSection({
  onOpen,
}: {
  onOpen: () => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const sectionVideoRef = useRef<HTMLVideoElement>(null);

  const whatsappUrl = `${brand.whatsappUrl}?text=${encodeURIComponent(
    "Hello Melora Luxe, I'd like to enquire about makeup availability.",
  )}`;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const lowPower =
      (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) ||
      (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) ||
      nav.connection?.saveData === true;

    const sectionVideo = sectionVideoRef.current;
    const observer =
      sectionVideo &&
      new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) sectionVideo.play().catch(() => {});
          else sectionVideo.pause();
        },
        { threshold: 0.05, rootMargin: "160px 0px" },
      );
    if (sectionVideo && observer) observer.observe(sectionVideo);

    if (reduced || lowPower) {
      return () => observer?.disconnect();
    }

    const ctx = gsap.context(() => {
      gsap.from(".book-glass", {
        y: 58,
        opacity: 0,
        duration: 1.05,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 76%",
        },
      });

      gsap.from(".book-headline > *", {
        y: 28,
        opacity: 0,
        stagger: 0.1,
        duration: 0.88,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
        },
      });

      if (!mobile && !lowPower) {
        gsap.to(".book-video", {
          yPercent: -10,
          scale: 1.06,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });
      }
    }, root);

    return () => {
      ctx.revert();
      observer?.disconnect();
    };
  }, []);

  return (
    <section
      id="book"
      ref={rootRef}
      className="relative w-full overflow-hidden bg-[#f6eee6] text-[#2b211a]"
      style={{ scrollMarginTop: "84px" }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <video
          ref={sectionVideoRef}
          src={videos.booking}
          muted
          loop
          playsInline
          preload="none"
          className="book-video absolute inset-0 h-[115%] w-full object-cover"
          style={{
            objectPosition: "center 30%",
            filter:
              "brightness(1.08) contrast(.9) saturate(.82) sepia(.05)",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#f8f1e9]/94 via-[#f6eee6]/72 to-[#f3e3d7]/38" />
        <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-transparent to-[#e8d4c5]/48" />

        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 14% 24%, rgba(255,255,255,.88), transparent 34%), radial-gradient(circle at 84% 76%, rgba(234,194,186,.30), transparent 42%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto grid max-w-[1450px] grid-cols-1 items-center gap-10 px-5 py-24 md:px-10 md:py-36 lg:grid-cols-12 lg:gap-14 lg:px-14">
        <div className="book-headline lg:col-span-5">
          <p className="mb-5 text-[0.56rem] tracking-[0.4em] uppercase text-[#a07855] md:text-[0.62rem]">
            Reserve Your Moment
          </p>

          <h2
            className="font-serif font-light leading-[0.92] tracking-[-0.04em] text-[#2b211a]"
            style={{
              fontSize: "clamp(3rem, 5.7vw, 5.5rem)",
            }}
          >
            <span className="block">Your signature look</span>
            <span className="block italic text-[#ad8058]">
              awaits.
            </span>
          </h2>

          <p
            className="mt-6 max-w-md font-light leading-relaxed text-[#6c594b]/72 md:mt-8"
            style={{
              fontSize: "clamp(0.96rem, 1.15vw, 1.06rem)",
            }}
          >
            Share your occasion and preferred date. We’ll respond
            personally with availability, next steps and everything
            you need to feel prepared.
          </p>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row">
            <button
              onClick={onOpen}
              className="group relative inline-flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-full bg-[#251b16] px-8 py-4 text-[0.66rem] font-medium tracking-[0.28em] uppercase text-[#faf5ee] shadow-[0_15px_38px_rgba(47,31,21,.16)] transition-all duration-500 hover:-translate-y-px hover:bg-[#ad8154] hover:shadow-[0_22px_50px_rgba(91,61,40,.20)]"
            >
              <span className="relative z-10">
                Reserve Your Date
              </span>
              <span className="relative z-10 h-px w-6 bg-[#ead9c3] transition-all duration-500 group-hover:w-10" />
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[#725b49]/15 bg-white/42 px-8 py-4 text-[0.64rem] tracking-[0.26em] uppercase text-[#5f4d40]/70 transition-all hover:border-[#b58a61]/30 hover:bg-white/72 hover:text-[#a97d54]"
            >
              WhatsApp
            </a>
          </div>

          <div className="mt-11 grid max-w-md grid-cols-1 gap-3 border-t border-[#765f4e]/10 pt-7 text-[0.72rem] tracking-[0.1em] text-[#655347]/58 sm:grid-cols-3 sm:gap-4">
            <a
              href={`mailto:${brand.email}`}
              className="transition-colors hover:text-[#a97d54]"
            >
              {brand.email}
            </a>

            <span>Haridwar</span>

            <a
              href={brand.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[#a97d54]"
            >
              @{brand.instagram}
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="book-glass relative overflow-hidden rounded-[2rem] border border-white/65 bg-white/56 p-7 shadow-[0_30px_90px_rgba(78,52,36,.11),inset_0_0_0_1px_rgba(255,255,255,.55)] md:p-10 lg:p-12">
            <div className="absolute -top-px left-10 right-10 h-px bg-gradient-to-r from-transparent via-[#c59a73]/55 to-transparent" />

            <div
              className="pointer-events-none absolute -right-20 -top-20 hidden h-64 w-64 rounded-full opacity-70 blur-3xl xl:block"
              style={{
                background:
                  "radial-gradient(circle, rgba(242,207,193,.46), transparent 68%)",
              }}
            />

            <p className="relative text-[0.54rem] tracking-[0.38em] uppercase text-[#a07855]">
              The Invitation
            </p>

            <h3
              className="relative mt-4 max-w-[620px] font-serif font-light leading-[1.02] text-[#2b211a]"
              style={{
                fontSize: "clamp(2rem, 3.4vw, 3.45rem)",
              }}
            >
              A private consultation for
              <span className="block italic text-[#ad8058]">
                your most defining day.
              </span>
            </h3>

            <ul className="relative mt-8 space-y-4 text-[#5f4d40]/72">
              {[
                "Personalised look design based on outfit, features and occasion",
                "Priority date confirmation and thoughtful studio scheduling",
                "Direct communication for questions, timing and refinements",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-4 rounded-[1.15rem] border border-[#7d6552]/8 bg-white/42 px-4 py-4"
                >
                  <span className="mt-2 h-px w-8 shrink-0 bg-[#b88961]" />
                  <span className="text-[0.94rem] leading-relaxed md:text-[1rem]">
                    {item}
                  </span>
                </li>
              ))}
            </ul>

            <div className="relative mt-8 grid gap-3 sm:grid-cols-3">
              {[
                ["Private", "One-to-one attention"],
                ["Personal", "Never template-led"],
                ["Refined", "From enquiry to reveal"],
              ].map(([title, copy]) => (
                <div
                  key={title}
                  className="rounded-[1.15rem] border border-[#7c6350]/8 bg-[#f7eee6]/56 p-4"
                >
                  <p className="text-[0.46rem] tracking-[0.25em] uppercase text-[#a07955]">
                    {title}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#6b584b]/58">
                    {copy}
                  </p>
                </div>
              ))}
            </div>

            <button
              onClick={onOpen}
              className="group relative mt-9 inline-flex min-h-[54px] w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-[#251b16] px-8 py-5 text-[0.68rem] font-medium tracking-[0.3em] uppercase text-[#faf5ee] shadow-[0_15px_38px_rgba(47,31,21,.15)] transition-all duration-500 hover:-translate-y-px hover:bg-[#ad8154] hover:shadow-[0_22px_52px_rgba(91,61,40,.20)]"
            >
              <span className="relative z-10">
                Begin Your Booking
              </span>
              <span className="relative z-10 h-px w-6 bg-[#ead9c3] transition-all duration-500 group-hover:w-11" />
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
