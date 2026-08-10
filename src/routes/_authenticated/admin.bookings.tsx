import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { listBookingRequests } from "@/lib/admin.functions";
import { statusLabel, STATUS_LABELS } from "@/lib/booking-shared";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Download,
  Filter,
  Search,
  SlidersHorizontal,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/bookings")({
  head: () => ({
    meta: [
      { title: "Bookings · Studio · Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: BookingsRoute,
});

function BookingsRoute() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const isDetailRoute =
    pathname.startsWith("/admin/bookings/") &&
    pathname !== "/admin/bookings/";

  if (isDetailRoute) {
    return <Outlet />;
  }

  return <BookingsPage />;
}

function BookingsPage() {
  const list = useServerFn(listBookingRequests);
  const navigate = useNavigate();

  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState<
    "created_desc" | "created_asc" | "event_asc" | "event_desc"
  >("created_desc");
  const [page, setPage] = useState(1);

  const pageSize = 25;

  const q = useQuery({
    queryKey: ["admin-bookings", status, search, from, to, sort, page],
    queryFn: () =>
      list({
        data: {
          status: status || undefined,
          search: search || undefined,
          from: from || undefined,
          to: to || undefined,
          sort,
          page,
          pageSize,
        },
      }),
  });

  const rows = q.data?.rows ?? [];
  const total = q.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const hasFilters = Boolean(status || search || from || to || sort !== "created_desc");

  const csv = useMemo(() => {
    if (rows.length === 0) return "";

    const header = [
      "public_ref",
      "status",
      "contact_full_name",
      "contact_phone",
      "contact_email",
      "event_type",
      "event_date",
      "event_start_time",
      "city",
      "state",
      "location_type",
      "party_size",
      "created_at",
    ];

    const escape = (v: any) => {
      const s = v == null ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    return [
      header.join(","),
      ...rows.map((r: any) =>
        header.map((k) => escape((r as any)[k])).join(","),
      ),
    ].join("\n");
  }, [rows]);

  function downloadCsv() {
    if (!csv) return;

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `melora-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearFilters() {
    setStatus("");
    setSearch("");
    setFrom("");
    setTo("");
    setSort("created_desc");
    setPage(1);
  }

  return (
    <div className="relative min-h-full overflow-hidden text-[#2b211a]">
      {/* Ambient luxury background */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -left-44 top-0 h-[30rem] w-[30rem] rounded-full opacity-60 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.98), rgba(239,217,199,.45) 46%, transparent 72%)",
          }}
        />
        <div
          className="absolute -right-44 top-[28rem] h-[30rem] w-[30rem] rounded-full opacity-45 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(236,194,187,.30), rgba(242,220,203,.12) 50%, transparent 72%)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-7 md:px-8 md:py-9">
        {/* Header */}
        <div className="mb-7 flex flex-col gap-5 border-b border-[#7b6250]/10 pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Link
                to="/admin"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#7b6250]/10 bg-white/54 text-[#655347]/45 transition-all hover:border-[#b68a62]/28 hover:text-[#a97d54]"
                aria-label="Back to overview"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <span className="text-[0.58rem] tracking-[0.32em] uppercase text-[#a07955]/72">
                Melora Luxe Studio
              </span>
            </div>

            <h1 className="mt-3 font-serif text-3xl tracking-[-0.025em] text-[#2b211a] md:text-5xl">
              Bookings
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#655347]/50">
              Review enquiries, filter by status or date, and open any booking
              for full details and actions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-full border border-[#7b6250]/10 bg-white/54 px-4 py-2.5">
              <span className="text-[0.54rem] tracking-[0.22em] uppercase text-[#655347]/38">
                Total
              </span>
              <span className="ml-3 font-serif text-lg text-[#a97d54]">
                {q.isLoading ? "…" : total}
              </span>
            </div>

            <button
              onClick={downloadCsv}
              disabled={rows.length === 0}
              className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#7b6250]/12 bg-white/54 px-4 py-2.5 text-[0.6rem] tracking-[0.24em] uppercase text-[#5f4d40]/65 transition-all duration-300 hover:border-[#b68a62]/28 hover:text-[#a97d54] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {/* Filters */}
        <section className="mb-5 overflow-hidden rounded-[1.3rem] border border-white/70 bg-white/58 shadow-[0_18px_55px_rgba(78,52,36,.055)] backdrop-blur-xl">
          <div className="flex flex-col gap-3 border-b border-[#7b6250]/8 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#a07955]/60" />
              <div>
                <p className="text-[0.56rem] tracking-[0.26em] uppercase text-[#655347]/42">
                  Filters
                </p>
                <p className="mt-0.5 text-xs text-[#655347]/32">
                  Search and refine booking requests
                </p>
              </div>
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="self-start rounded-full border border-[#7b6250]/10 px-3 py-2 text-[0.55rem] tracking-[0.22em] uppercase text-[#655347]/45 transition-colors hover:border-[#b68a62]/28 hover:text-[#a97d54] md:self-auto"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-12 md:p-5">
            <div className="relative md:col-span-4">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#655347]/30" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Ref, name, phone, email or city"
                className="w-full rounded-xl border border-[#7b6250]/10 bg-white/72 py-3 pl-10 pr-3 text-sm text-[#2b211a] outline-none transition-all placeholder:text-[#655347]/28 focus:border-[#b68a62]/38 focus:bg-white/92"
              />
            </div>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#7b6250]/10 bg-white/72 px-3 py-3 text-sm text-[#2b211a] outline-none transition-all focus:border-[#b68a62]/38 md:col-span-2"
            >
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>

            <div className="relative md:col-span-2">
              <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#655347]/28" />
              <input
                type="date"
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#7b6250]/10 bg-white/72 py-3 pl-10 pr-3 text-sm text-[#2b211a] outline-none transition-all focus:border-[#b68a62]/38"
                aria-label="From date"
              />
            </div>

            <div className="relative md:col-span-2">
              <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#655347]/28" />
              <input
                type="date"
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-[#7b6250]/10 bg-white/72 py-3 pl-10 pr-3 text-sm text-[#2b211a] outline-none transition-all focus:border-[#b68a62]/38"
                aria-label="To date"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as any)}
              className="rounded-xl border border-[#7b6250]/10 bg-white/72 px-3 py-3 text-sm text-[#2b211a] outline-none transition-all focus:border-[#b68a62]/38 md:col-span-2"
            >
              <option value="created_desc">Newest submitted</option>
              <option value="created_asc">Oldest submitted</option>
              <option value="event_asc">Event date ↑</option>
              <option value="event_desc">Event date ↓</option>
            </select>
          </div>
        </section>

        {q.isError && (
          <div className="mb-5 rounded-2xl border border-red-300/15 bg-red-300/[0.04] px-4 py-3">
            <p className="text-sm text-red-200">
              {q.error instanceof Error ? q.error.message : "Failed to load"}
            </p>
          </div>
        )}

        {/* Desktop table */}
        <div className="hidden overflow-hidden rounded-[1.3rem] border border-white/70 bg-white/56 shadow-[0_18px_55px_rgba(78,52,36,.05)] backdrop-blur-xl md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-[#7b6250]/10 bg-white/72 text-[0.56rem] tracking-[0.24em] uppercase text-[#655347]/34">
                <tr>
                  <th className="px-5 py-4 text-left">Reference</th>
                  <th className="px-5 py-4 text-left">Client</th>
                  <th className="px-5 py-4 text-left">Event</th>
                  <th className="px-5 py-4 text-left">Date</th>
                  <th className="px-5 py-4 text-left">City</th>
                  <th className="px-5 py-4 text-left">Status</th>
                  <th className="px-5 py-4 text-right">Open</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#7b6250]/8">
                {q.isLoading && (
                  <tr>
                    <td colSpan={7} className="p-7 text-[#655347]/48">
                      Loading bookings…
                    </td>
                  </tr>
                )}

                {!q.isLoading && rows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-8 text-center">
                      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#7b6250]/10 bg-white/54">
                        <Filter className="h-4 w-4 text-[#655347]/30" />
                      </div>
                      <p className="mt-4 font-serif text-lg text-[#2b211a]">
                        No bookings match.
                      </p>
                      <p className="mt-1 text-sm text-[#655347]/40">
                        Try changing your filters or search.
                      </p>
                    </td>
                  </tr>
                )}

                {rows.map((r: any) => (
                  <tr
                    key={r.id}
                    onClick={() =>
                      navigate({
                        to: "/admin/bookings/$id",
                        params: { id: r.id },
                      })
                    }
                    className="group cursor-pointer transition-all duration-250 hover:bg-[#f3e4d7]/52"
                  >
                    <td className="px-5 py-4">
                      <span className="font-mono text-sm tracking-wide text-[#a97d54]">
                        {r.public_ref}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="font-medium text-[#2b211a]">
                        {r.contact_full_name}
                      </div>
                      <div className="mt-1 text-xs text-[#655347]/38">
                        {r.contact_phone}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="text-[#4f4036]/78">{r.event_type}</div>
                      <div className="mt-1 text-xs text-[#655347]/36">
                        Party size {r.party_size ?? 1}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="text-[#4f4036]/72">{r.event_date}</div>
                      <div className="mt-1 text-xs text-[#655347]/36">
                        {r.event_start_time || "Time pending"}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-[#5f4d40]/60">
                      {r.city || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex whitespace-nowrap rounded-full border border-[#b68a62]/22 bg-[#f1e1d4]/72 px-2.5 py-1 text-[0.52rem] tracking-[0.16em] uppercase text-[#a97d54]">
                        {statusLabel(r.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#7b6250]/10 text-[#655347]/24 transition-all duration-300 group-hover:border-[#b68a62]/28 group-hover:text-[#a97d54]">
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile cards */}
        <div className="space-y-3 md:hidden">
          {q.isLoading && (
            <div className="rounded-2xl border border-[#7b6250]/10 bg-white/56 p-5 text-sm text-[#655347]/45">
              Loading bookings…
            </div>
          )}

          {!q.isLoading && rows.length === 0 && (
            <div className="rounded-2xl border border-[#7b6250]/10 bg-white/56 p-6 text-center">
              <p className="font-serif text-lg text-[#2b211a]">No bookings match.</p>
              <p className="mt-1 text-sm text-[#655347]/40">
                Try changing your filters or search.
              </p>
            </div>
          )}

          {rows.map((r: any) => (
            <button
              key={r.id}
              onClick={() =>
                navigate({
                  to: "/admin/bookings/$id",
                  params: { id: r.id },
                })
              }
              className="group w-full rounded-[1.2rem] border border-[#7b6250]/10 bg-white/56 p-5 text-left transition-all hover:border-[#b68a62]/22 hover:bg-[#f3e4d7]/52"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-sm tracking-wide text-[#a97d54]">
                    {r.public_ref}
                  </p>
                  <p className="mt-2 font-serif text-xl text-[#2b211a]">
                    {r.contact_full_name}
                  </p>
                  <p className="mt-1 text-xs text-[#655347]/40">
                    {r.contact_phone}
                  </p>
                </div>

                <span className="inline-flex rounded-full border border-[#b68a62]/22 bg-[#f1e1d4]/72 px-2.5 py-1 text-[0.5rem] tracking-[0.16em] uppercase text-[#a97d54]">
                  {statusLabel(r.status)}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[#7b6250]/8 pt-4">
                <div>
                  <p className="text-[0.5rem] tracking-[0.2em] uppercase text-[#655347]/30">
                    Event
                  </p>
                  <p className="mt-1 text-sm text-[#4f4036]/68">{r.event_type}</p>
                </div>

                <div>
                  <p className="text-[0.5rem] tracking-[0.2em] uppercase text-[#655347]/30">
                    Date
                  </p>
                  <p className="mt-1 text-sm text-[#4f4036]/68">{r.event_date}</p>
                </div>

                <div>
                  <p className="text-[0.5rem] tracking-[0.2em] uppercase text-[#655347]/30">
                    City
                  </p>
                  <p className="mt-1 text-sm text-[#4f4036]/68">
                    {r.city || "—"}
                  </p>
                </div>

                <div className="flex items-end justify-end">
                  <span className="inline-flex items-center gap-2 text-[0.55rem] tracking-[0.18em] uppercase text-[#655347]/35 group-hover:text-[#a97d54]">
                    Open
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Pagination */}
        <div className="mt-5 flex flex-col gap-4 rounded-[1.1rem] border border-[#7b6250]/8 bg-white/52 px-4 py-4 text-xs text-[#655347]/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {total === 0
              ? "0 results"
              : `Showing ${(page - 1) * pageSize + 1}–${Math.min(
                  page * pageSize,
                  total,
                )} of ${total}`}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-2 rounded-full border border-[#7b6250]/10 px-3.5 py-2 text-[0.54rem] tracking-[0.18em] uppercase transition-all hover:border-[#b68a62]/28 hover:text-[#a97d54] disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ArrowLeft className="h-3 w-3" />
              Prev
            </button>

            <span className="px-2 text-[0.56rem] tracking-[0.14em] uppercase text-[#655347]/34">
              Page {page} / {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-2 rounded-full border border-[#7b6250]/10 px-3.5 py-2 text-[0.54rem] tracking-[0.18em] uppercase transition-all hover:border-[#b68a62]/28 hover:text-[#a97d54] disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-[#655347]/28">
          Open any booking to review details, approve, reschedule or contact the
          customer.
        </p>
      </div>
    </div>
  );
}
