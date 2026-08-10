import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useState } from "react";
import {
  listNotifications,
  retryNotification,
} from "@/lib/admin.functions";

export const Route = createFileRoute(
  "/_authenticated/admin/notifications",
)({
  head: () => ({
    meta: [
      {
        title: "Notifications · Studio · Melora Luxe",
      },
      {
        name: "robots",
        content: "noindex,nofollow",
      },
    ],
  }),
  component: NotificationsPage,
});

const STATES = [
  "",
  "queued",
  "sending",
  "sent",
  "failed",
  "skipped",
];

function NotificationsPage() {
  const [state, setState] = useState("");
  const list = useServerFn(listNotifications);
  const retry = useServerFn(retryNotification);
  const qc = useQueryClient();

  const q = useQuery({
    queryKey: ["admin-notifications", state],
    queryFn: () =>
      list({
        data: {
          state: state || undefined,
          limit: 200,
        },
      }),
  });

  const m = useMutation({
    mutationFn: (id: string) =>
      retry({
        data: { id },
      }),
    onSuccess: () =>
      qc.invalidateQueries({
        queryKey: ["admin-notifications"],
      }),
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 text-[#2b211a] md:px-8 md:py-9">
      <div className="mb-7 border-b border-[#7b6250]/10 pb-6">
        <p className="text-[0.56rem] tracking-[0.32em] uppercase text-[#a07955]">
          Melora Luxe Studio
        </p>

        <h1 className="mt-2 font-serif text-3xl font-light tracking-[-0.03em] text-[#2b211a] md:text-5xl">
          Notifications
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#655347]/58">
          Monitor booking messages and delivery attempts. Email
          delivery depends on configured provider credentials.
        </p>
      </div>

      {q.isError && (
        <div className="mb-5 rounded-[1rem] border border-[#c98e94]/22 bg-[#fff1f2]/82 px-4 py-3 text-sm text-[#a65f66]">
          {q.error instanceof Error
            ? q.error.message
            : "Failed to load notifications"}
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3 rounded-[1.15rem] border border-white/72 bg-white/54 p-4 shadow-[0_14px_40px_rgba(78,52,36,.045)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[0.52rem] tracking-[0.24em] uppercase text-[#655347]/38">
            Delivery state
          </p>
          <p className="mt-1 text-xs text-[#655347]/45">
            Filter notification attempts by status.
          </p>
        </div>

        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className="min-w-[176px] rounded-xl border border-[#7b6250]/12 bg-white/84 px-3 py-2.5 text-sm text-[#2b211a] outline-none transition focus:border-[#b68a62]/35"
        >
          {STATES.map((s) => (
            <option key={s} value={s}>
              {s || "All states"}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-[1.3rem] border border-white/72 bg-white/62 shadow-[0_18px_55px_rgba(78,52,36,.055)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead className="border-b border-[#7b6250]/8 bg-[#f3e7dc]/78 text-[0.54rem] tracking-[0.26em] uppercase text-[#655347]/42">
              <tr>
                <th className="px-4 py-3.5 text-left">
                  Channel
                </th>
                <th className="px-4 py-3.5 text-left">
                  Template
                </th>
                <th className="px-4 py-3.5 text-left">
                  Recipient
                </th>
                <th className="px-4 py-3.5 text-left">
                  State
                </th>
                <th className="px-4 py-3.5 text-left">
                  Attempts
                </th>
                <th className="px-4 py-3.5 text-left">
                  Created
                </th>
                <th className="px-4 py-3.5 text-left">
                  Booking
                </th>
                <th className="px-4 py-3.5 text-left" />
              </tr>
            </thead>

            <tbody className="divide-y divide-[#7b6250]/8">
              {q.isLoading && (
                <tr>
                  <td
                    colSpan={8}
                    className="p-6 text-[#655347]/56"
                  >
                    Loading…
                  </td>
                </tr>
              )}

              {!q.isLoading &&
                (q.data ?? []).length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="p-7 text-center text-[#655347]/56"
                    >
                      No messages.
                    </td>
                  </tr>
                )}

              {(q.data ?? []).map((n: any) => (
                <tr
                  key={n.id}
                  className="transition-colors hover:bg-[#f3e4d7]/42"
                >
                  <td className="px-4 py-3 uppercase tracking-[0.18em] text-[0.62rem] text-[#4f4036]/74">
                    {n.channel}
                  </td>

                  <td className="px-4 py-3 text-[#2b211a]">
                    {n.template_key}
                  </td>

                  <td className="px-4 py-3 text-[#655347]/68">
                    {n.recipient || "—"}
                  </td>

                  <td
                    className={`px-4 py-3 text-[0.58rem] tracking-[0.18em] uppercase ${stateColor(
                      n.state,
                    )}`}
                  >
                    {n.state}
                  </td>

                  <td className="px-4 py-3 text-[#655347]/62">
                    {n.attempts}
                  </td>

                  <td className="whitespace-nowrap px-4 py-3 text-[#655347]/56">
                    {new Date(n.created_at).toLocaleString()}
                  </td>

                  <td className="px-4 py-3">
                    <Link
                      to="/admin/bookings/$id"
                      params={{ id: n.booking_id }}
                      className="text-[#a97d54] hover:underline"
                    >
                      Open
                    </Link>
                  </td>

                  <td className="px-4 py-3">
                    {n.state === "failed" && (
                      <button
                        onClick={() => m.mutate(n.id)}
                        disabled={m.isPending}
                        className="text-xs tracking-[0.18em] uppercase text-[#a97d54] hover:underline disabled:opacity-50"
                      >
                        Retry
                      </button>
                    )}

                    {n.last_error && (
                      <span
                        title={n.last_error}
                        className="ml-2 inline-block max-w-[12rem] truncate align-middle text-[0.62rem] text-[#a65f66]"
                      >
                        {n.last_error}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function stateColor(s: string) {
  switch (s) {
    case "sent":
      return "text-[#5f7a67]";
    case "failed":
      return "text-[#a65f66]";
    case "queued":
      return "text-[#a1784f]";
    case "skipped":
      return "text-[#655347]/50";
    default:
      return "text-[#655347]/70";
  }
}
