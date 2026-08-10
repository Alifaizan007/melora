import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  listCalendar,
  addAvailabilityBlock,
  removeAvailabilityBlock,
} from "@/lib/admin.functions";
import { statusLabel } from "@/lib/booking-shared";

export const Route = createFileRoute("/_authenticated/admin/calendar")({
  head: () => ({
    meta: [
      { title: "Calendar · Studio · Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: CalendarPage,
});

function monthRange(y: number, m: number) {
  const first = new Date(y, m, 1);
  const last = new Date(y, m + 1, 0);
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  return { from: iso(first), to: iso(last), first, last };
}

function CalendarPage() {
  const now = new Date();
  const [y, setY] = useState(now.getFullYear());
  const [m, setM] = useState(now.getMonth());
  const { from, to, first, last } = useMemo(
    () => monthRange(y, m),
    [y, m],
  );

  const list = useServerFn(listCalendar);
  const add = useServerFn(addAvailabilityBlock);
  const remove = useServerFn(removeAvailabilityBlock);
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ["admin-calendar", from, to],
    queryFn: () => list({ data: { from, to } }),
  });

  const invalidate = () =>
    qc.invalidateQueries({ queryKey: ["admin-calendar"] });

  const addM = useMutation({
    mutationFn: (block_date: string) =>
      add({ data: { block_date, reason: "Blocked" } }),
    onSuccess: invalidate,
  });

  const rmM = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: invalidate,
  });

  const byDate = useMemo(() => {
    const map = new Map<
      string,
      { bookings: any[]; block: any | null }
    >();

    for (const b of q.data?.bookings ?? []) {
      const k = b.event_date;
      const cur = map.get(k) ?? {
        bookings: [],
        block: null,
      };
      cur.bookings.push(b);
      map.set(k, cur);
    }

    for (const bl of q.data?.blocks ?? []) {
      const k = bl.block_date;
      const cur = map.get(k) ?? {
        bookings: [],
        block: null,
      };
      cur.block = bl;
      map.set(k, cur);
    }

    return map;
  }, [q.data]);

  const days: (Date | null)[] = [];
  const startDow = (first.getDay() + 6) % 7;

  for (let i = 0; i < startDow; i++) days.push(null);
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(y, m, d));
  }

  const monthLabel = first.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  function shift(delta: number) {
    const nm = m + delta;
    if (nm < 0) {
      setM(11);
      setY(y - 1);
    } else if (nm > 11) {
      setM(0);
      setY(y + 1);
    } else {
      setM(nm);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 text-[#2b211a] md:px-8 md:py-9">
      <div className="mb-7 flex flex-col gap-5 border-b border-[#7b6250]/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.56rem] tracking-[0.32em] uppercase text-[#a07955]">
            Studio Calendar
          </p>
          <h1 className="mt-2 font-serif text-3xl font-light tracking-[-0.03em] text-[#2b211a] md:text-5xl">
            Calendar
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#655347]/58">
            Review upcoming bookings and block unavailable dates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => shift(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7b6250]/12 bg-white/58 text-[#5f4d40]/70 transition hover:border-[#b68a62]/28 hover:text-[#a97d54]"
            aria-label="Previous month"
          >
            ‹
          </button>

          <p className="min-w-[10rem] text-center text-[0.62rem] tracking-[0.22em] uppercase text-[#5f4d40]/68">
            {monthLabel}
          </p>

          <button
            onClick={() => shift(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#7b6250]/12 bg-white/58 text-[#5f4d40]/70 transition hover:border-[#b68a62]/28 hover:text-[#a97d54]"
            aria-label="Next month"
          >
            ›
          </button>
        </div>
      </div>

      {q.isError && (
        <div className="mb-5 rounded-[1rem] border border-[#c98e94]/22 bg-[#fff1f2]/82 px-4 py-3 text-sm text-[#a65f66]">
          {q.error instanceof Error
            ? q.error.message
            : "Failed to load calendar"}
        </div>
      )}

      <div className="overflow-x-auto pb-2">
        <div className="min-w-[820px]">
          <div className="mb-2 grid grid-cols-7 gap-2 text-[0.56rem] tracking-[0.28em] uppercase text-[#655347]/42">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
              (d) => (
                <div key={d} className="px-2">
                  {d}
                </div>
              ),
            )}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((d, i) => {
              if (!d) {
                return (
                  <div
                    key={i}
                    className="h-28 rounded-[1rem] border border-transparent"
                  />
                );
              }

              const iso = `${d.getFullYear()}-${String(
                d.getMonth() + 1,
              ).padStart(2, "0")}-${String(d.getDate()).padStart(
                2,
                "0",
              )}`;

              const cell = byDate.get(iso);
              const bookings = cell?.bookings ?? [];
              const block = cell?.block ?? null;
              const isToday =
                iso === new Date().toISOString().slice(0, 10);

              return (
                <div
                  key={iso}
                  className={`flex h-28 flex-col overflow-hidden rounded-[1rem] border p-2 text-xs shadow-[0_10px_28px_rgba(78,52,36,.035)] ${
                    block
                      ? "border-[#c98e94]/28 bg-[#fff1f2]/78"
                      : "border-white/72 bg-white/60"
                  } ${
                    isToday
                      ? "ring-1 ring-[#b68a62]/34"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#4f4036]/82">
                      {d.getDate()}
                    </span>

                    {block ? (
                      <button
                        onClick={() => rmM.mutate(block.id)}
                        title="Unblock"
                        className="text-[0.52rem] uppercase tracking-[0.14em] text-[#a65f66]"
                      >
                        Unblock
                      </button>
                    ) : (
                      <button
                        onClick={() => addM.mutate(iso)}
                        title="Block day"
                        className="text-[0.52rem] uppercase tracking-[0.14em] text-[#655347]/40 hover:text-[#a97d54]"
                      >
                        Block
                      </button>
                    )}
                  </div>

                  <div className="mt-2 space-y-1 overflow-hidden">
                    {bookings.slice(0, 2).map((b: any) => (
                      <Link
                        key={b.id}
                        to="/admin/bookings/$id"
                        params={{ id: b.id }}
                        className="block truncate rounded-md border border-[#b68a62]/14 bg-[#f1e1d4]/72 px-2 py-1 text-[0.62rem] text-[#9f754e]"
                      >
                        {b.event_start_time?.slice(0, 5) ?? ""}{" "}
                        {b.contact_full_name}
                      </Link>
                    ))}

                    {bookings.length > 2 && (
                      <p className="text-[0.58rem] text-[#655347]/50">
                        +{bookings.length - 2} more
                      </p>
                    )}

                    {block && (
                      <p className="truncate text-[0.58rem] text-[#a65f66]">
                        Blocked
                        {block.reason ? `: ${block.reason}` : ""}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <section className="mt-8">
        <p className="text-[0.52rem] tracking-[0.28em] uppercase text-[#655347]/36">
          Monthly Schedule
        </p>
        <h2 className="mb-4 mt-1 font-serif text-2xl font-light text-[#2b211a]">
          Events this month
        </h2>

        <div className="divide-y divide-[#7b6250]/8 overflow-hidden rounded-[1.3rem] border border-white/72 bg-white/60 shadow-[0_18px_55px_rgba(78,52,36,.055)]">
          {(q.data?.bookings ?? []).length === 0 && (
            <p className="p-5 text-sm text-[#655347]/56">
              No events scheduled.
            </p>
          )}

          {(q.data?.bookings ?? []).map((b: any) => (
            <Link
              key={b.id}
              to="/admin/bookings/$id"
              params={{ id: b.id }}
              className="flex flex-wrap items-center gap-3 p-4 transition-colors hover:bg-[#f3e4d7]/44"
            >
              <span className="font-mono text-sm text-[#a97d54]">
                {b.public_ref}
              </span>
              <span className="text-sm font-medium text-[#2b211a]">
                {b.contact_full_name}
              </span>
              <span className="text-xs text-[#655347]/56">
                {b.event_date}{" "}
                {b.event_start_time?.slice(0, 5) ?? ""} · {b.city}
              </span>
              <span className="ml-auto text-[0.56rem] tracking-[0.2em] uppercase text-[#a97d54]">
                {statusLabel(b.status)}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
