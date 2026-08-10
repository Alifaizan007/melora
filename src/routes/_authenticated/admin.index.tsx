import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { dashboardMetrics } from "@/lib/admin.functions";
import { statusLabel } from "@/lib/booking-shared";
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Inbox,
  Sparkles,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "Overview · Studio · Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const fetchMetrics = useServerFn(dashboardMetrics);
  const q = useQuery({
    queryKey: ["admin-metrics"],
    queryFn: () => fetchMetrics(),
  });

  const m = q.data?.metrics;
  const recent = q.data?.recent ?? [];

  const cards = [
    {
      label: "New leads",
      value: m?.newLeads,
      hint: "Awaiting first review",
      tone: "info",
      icon: Inbox,
    },
    {
      label: "Under review",
      value: m?.underReview,
      hint: "Currently being scoped",
      tone: "info",
      icon: Clock3,
    },
    {
      label: "Awaiting advance",
      value: m?.awaitingAdv,
      hint: "Payment confirmation pending",
      tone: "warning",
      icon: CreditCard,
    },
    {
      label: "Confirmed",
      value: m?.confirmed,
      hint: "Approved bookings",
      tone: "success",
      icon: CheckCircle2,
    },
    {
      label: "Next 30 days",
      value: m?.upcoming,
      hint: "Upcoming events",
      tone: "champagne",
      icon: CalendarDays,
    },
    {
      label: "Notification failures",
      value: m?.notifFailed,
      hint: "Requires attention",
      tone: m?.notifFailed ? "danger" : "muted",
      icon: BellRing,
    },
  ];

  const totalActive =
    (m?.newLeads ?? 0) +
    (m?.underReview ?? 0) +
    (m?.awaitingAdv ?? 0) +
    (m?.confirmed ?? 0);

  return (
    <div className="relative min-h-full overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -left-40 top-0 h-[32rem] w-[32rem] rounded-full opacity-70 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.98), rgba(239,217,199,.48) 46%, transparent 72%)",
          }}
        />
        <div
          className="absolute -right-40 top-[28rem] h-[30rem] w-[30rem] rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(236,194,187,.34), rgba(242,220,203,.14) 50%, transparent 72%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-7 md:px-8 md:py-9">
        <div className="mb-8 flex flex-col gap-5 border-b border-[#7b6250]/10 pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-[0.56rem] tracking-[0.32em] uppercase text-[#a07955]">
                Melora Luxe Studio
              </span>
              <span className="h-px w-10 bg-gradient-to-r from-[#b98b63]/60 to-transparent" />
            </div>

            <h1 className="mt-2 font-serif text-3xl font-light tracking-[-0.03em] text-[#2b211a] md:text-5xl">
              Overview
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#655347]/58">
              A focused view of enquiries, confirmed bookings and anything that needs your attention.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-full border border-[#7b6250]/10 bg-white/54 px-4 py-2.5 shadow-[0_10px_28px_rgba(78,52,36,.05)] backdrop-blur-xl">
              <span className="text-[0.52rem] tracking-[0.22em] uppercase text-[#6d594b]/42">
                Active pipeline
              </span>
              <span className="ml-3 font-serif text-lg text-[#a97d54]">
                {q.isLoading ? "…" : totalActive}
              </span>
            </div>

            <Link
              to="/admin/bookings"
              className="group inline-flex min-h-[44px] items-center gap-3 rounded-full bg-[#251b16] px-5 py-2.5 text-[0.6rem] font-medium tracking-[0.24em] uppercase text-[#faf5ee] shadow-[0_12px_30px_rgba(47,31,21,.14)] transition-all duration-300 hover:-translate-y-px hover:bg-[#ad8154]"
            >
              Open bookings
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {q.isError && (
          <div className="mb-6 rounded-[1rem] border border-[#c98e94]/20 bg-[#fff1f2]/80 px-4 py-3">
            <p className="text-sm text-[#a65f66]">
              {q.error instanceof Error ? q.error.message : "Failed to load"}
            </p>
          </div>
        )}

        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[0.52rem] tracking-[0.28em] uppercase text-[#6d594b]/36">
                Studio Snapshot
              </p>
              <h2 className="mt-1 font-serif text-xl font-light text-[#2b211a] md:text-2xl">
                Today at a glance
              </h2>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#b68a62]/14 bg-white/52 shadow-[0_10px_24px_rgba(78,52,36,.04)]">
              <Sparkles className="h-4 w-4 text-[#a47a55]" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 md:gap-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <div
                  key={card.label}
                  className="group relative overflow-hidden rounded-[1.35rem] border border-white/66 bg-white/56 p-5 shadow-[0_16px_46px_rgba(78,52,36,.055)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#b68a62]/22 hover:bg-white/78 hover:shadow-[0_24px_60px_rgba(78,52,36,.09)] md:p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[0.54rem] tracking-[0.26em] uppercase text-[#6d594b]/46">
                        {card.label}
                      </p>
                      <p
                        className={`mt-3 font-serif text-4xl font-light md:text-[2.75rem] ${toneClass(
                          card.tone,
                        )}`}
                      >
                        {q.isLoading ? "…" : card.value ?? 0}
                      </p>
                    </div>

                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7b6250]/9 bg-[#f8efe7]/72 text-[#6a5749]/42 transition-colors duration-300 group-hover:border-[#b68a62]/20 group-hover:text-[#a47a55]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#655347]/46">
                    {card.hint}
                  </p>

                  <div className="mt-5 h-px w-full overflow-hidden bg-[#7b6250]/7">
                    <div className="h-full w-0 bg-gradient-to-r from-[#c59a72] via-[#af8058] to-transparent transition-all duration-700 group-hover:w-full" />
                  </div>

                  <div
                    className="pointer-events-none absolute -bottom-16 -right-16 h-36 w-36 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(227,190,169,.32), transparent 70%)",
                    }}
                  />
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-10 md:mt-12">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-[0.52rem] tracking-[0.28em] uppercase text-[#6d594b]/36">
                Recent Activity
              </p>
              <h2 className="mt-1 font-serif text-xl font-light text-[#2b211a] md:text-2xl">
                Recent booking requests
              </h2>
            </div>

            <Link
              to="/admin/bookings"
              className="group inline-flex items-center gap-2 text-[0.56rem] tracking-[0.24em] uppercase text-[#655347]/48 transition-colors hover:text-[#a97d54]"
            >
              View all
              <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-[1.4rem] border border-white/66 bg-white/54 shadow-[0_18px_55px_rgba(78,52,36,.055)] backdrop-blur-xl">
            {q.isLoading && (
              <div className="p-6">
                <p className="text-sm text-[#655347]/52">Loading recent requests…</p>
              </div>
            )}

            {!q.isLoading && recent.length === 0 && (
              <div className="p-7 text-center md:p-10">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#7b6250]/9 bg-[#f8efe7]/72">
                  <Inbox className="h-4 w-4 text-[#6a5749]/36" />
                </div>
                <p className="mt-4 font-serif text-lg text-[#2b211a]">
                  No booking requests yet.
                </p>
                <p className="mt-2 text-sm text-[#655347]/45">
                  New enquiries will appear here automatically.
                </p>
              </div>
            )}

            <div className="divide-y divide-[#7b6250]/8">
              {recent.map((row: any) => (
                <Link
                  key={row.id}
                  to="/admin/bookings/$id"
                  params={{ id: row.id }}
                  className="group grid grid-cols-1 gap-3 px-5 py-4 transition-all duration-300 hover:bg-[#f4e6da]/48 md:grid-cols-[150px_1.2fr_1.6fr_auto] md:items-center md:gap-5 md:px-6 md:py-5"
                >
                  <div>
                    <span className="font-mono text-sm tracking-wide text-[#a97d54]">
                      {row.public_ref}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-[#2b211a]">
                      {row.contact_full_name}
                    </p>
                    <p className="mt-1 text-xs text-[#655347]/38">
                      {row.city || "Location pending"}
                    </p>
                  </div>

                  <div className="text-xs leading-relaxed text-[#655347]/48">
                    <span className="text-[#4f4036]/68">{row.event_type}</span>
                    <span className="mx-2 text-[#655347]/18">·</span>
                    <span>{row.event_date}</span>
                  </div>

                  <div className="flex items-center gap-3 md:justify-end">
                    <span className="inline-flex rounded-full border border-[#b68a62]/18 bg-[#f2e3d6]/68 px-2.5 py-1 text-[0.52rem] tracking-[0.18em] uppercase text-[#9f754e]">
                      {statusLabel(row.status)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#655347]/24 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#a97d54]" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function toneClass(tone: string) {
  switch (tone) {
    case "success":
      return "text-[#5f7a67]";
    case "warning":
      return "text-[#a1784f]";
    case "danger":
      return "text-[#a65f66]";
    case "champagne":
      return "text-[#a97d54]";
    case "muted":
      return "text-[#6d594b]/56";
    default:
      return "text-[#2b211a]";
  }
}
