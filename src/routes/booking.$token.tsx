import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getBookingByToken } from "@/lib/bookings.functions";
import { MeloraNav } from "@/components/melora/MeloraNav";
import { MeloraFooter } from "@/components/melora/MeloraFooter";
import { statusLabel } from "@/lib/booking-shared";
import { useState } from "react";

export const Route = createFileRoute("/booking/$token")({
  head: () => ({
    meta: [
      { title: "Your Booking — Melora Luxe" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: TrackingPage,
});

function TrackingPage() {
  const { token } = useParams({ from: "/booking/$token" });
  const [menuOpen, setMenuOpen] = useState(false);
  const fetchByToken = useServerFn(getBookingByToken);
  const q = useQuery({
    queryKey: ["booking-track", token],
    queryFn: () => fetchByToken({ data: { token } }),
    refetchOnWindowFocus: true,
    staleTime: 30_000,
  });

  return (
    <main className="min-h-screen bg-obsidian text-ivory">
      <MeloraNav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <section className="pt-32 md:pt-40 pb-20 px-4 md:px-10">
        <div className="mx-auto max-w-2xl">
          <p className="text-[0.68rem] tracking-[0.4em] uppercase text-champagne/80">
            Booking Reference
          </p>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl">Your reservation</h1>
          <p className="mt-3 text-ivory/60 text-sm">
            Bookmark this page — it updates automatically as Manisha reviews and confirms your date.
          </p>

          <div className="mt-10 rounded-3xl border border-ivory/12 bg-obsidian/60 p-6 md:p-10">
            {q.isLoading && <p className="text-ivory/60 text-sm">Loading…</p>}
            {q.isError && (
              <p className="text-red-300 text-sm">
                We couldn't load this booking. The link may be incorrect or expired.
              </p>
            )}
            {q.data && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs tracking-[0.3em] uppercase text-ivory/50">
                      Reference
                    </p>
                    <p className="mt-1 font-serif text-2xl text-champagne">{q.data.public_ref}</p>
                  </div>
                  <span className="inline-flex items-center rounded-full border border-champagne/40 px-3 py-1 text-[0.62rem] tracking-[0.3em] uppercase text-champagne">
                    {statusLabel(q.data.status)}
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-y-4 gap-x-6 text-sm">
                  <Item k="Name" v={q.data.contact_full_name} />
                  <Item k="Event" v={q.data.event_type} />
                  <Item k="Date" v={q.data.event_date} />
                  <Item k="City" v={q.data.city} />
                  <Item k="Party size" v={String(q.data.party_size)} />
                  <Item
                    k="Location"
                    v={q.data.location_type === "studio" ? "Melora studio" : "Client venue"}
                  />
                </dl>

                {q.data.services && q.data.services.length > 0 && (
                  <div>
                    <p className="text-xs tracking-[0.3em] uppercase text-ivory/50 mb-2">
                      Services
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {q.data.services.map((s: string) => (
                        <span
                          key={s}
                          className="rounded-full border border-ivory/20 px-3 py-1 text-xs text-ivory/80"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {q.data.quote && (
                  <div className="rounded-2xl border border-champagne/30 bg-champagne/[0.04] p-5">
                    <p className="text-[0.62rem] tracking-[0.3em] uppercase text-champagne mb-3">
                      Quotation
                    </p>
                    <dl className="grid grid-cols-2 gap-y-2 text-sm">
                      <Item k="Service" v={`₹ ${q.data.quote.service_amount.toLocaleString("en-IN")}`} />
                      <Item k="Travel" v={`₹ ${q.data.quote.travel_amount.toLocaleString("en-IN")}`} />
                      <Item k="Stay" v={`₹ ${q.data.quote.stay_amount.toLocaleString("en-IN")}`} />
                      <Item k="Adjustments" v={`₹ ${q.data.quote.adjustments.toLocaleString("en-IN")}`} />
                    </dl>
                    <div className="mt-4 pt-4 border-t border-champagne/20 flex items-baseline justify-between">
                      <span className="text-xs tracking-[0.3em] uppercase text-ivory/60">Total</span>
                      <span className="font-serif text-2xl text-champagne">
                        ₹ {q.data.quote.total_amount.toLocaleString("en-IN")}
                      </span>
                    </div>
                    {q.data.quote.valid_until && (
                      <p className="mt-2 text-xs text-ivory/50">
                        Valid until {q.data.quote.valid_until}
                      </p>
                    )}
                    {q.data.quote.customer_visible_notes && (
                      <p className="mt-3 text-sm text-ivory/70 italic">
                        {q.data.quote.customer_visible_notes}
                      </p>
                    )}
                  </div>
                )}

                {q.data.customer_visible_notes && !q.data.quote && (
                  <p className="text-sm text-ivory/70 italic border-l-2 border-champagne pl-4">
                    {q.data.customer_visible_notes}
                  </p>
                )}

                <div className="pt-4 border-t border-ivory/10 flex flex-wrap gap-3">
                  <a
                    href="https://wa.me/918125867716"
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-champagne px-5 py-2 text-xs tracking-[0.3em] uppercase text-champagne"
                  >
                    Message Manisha
                  </a>
                  <Link
                    to="/"
                    className="rounded-full border border-ivory/20 px-5 py-2 text-xs tracking-[0.3em] uppercase text-ivory/70"
                  >
                    Back to site
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <MeloraFooter />
    </main>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-[0.62rem] tracking-[0.3em] uppercase text-ivory/50">{k}</dt>
      <dd className="mt-1 text-ivory">{v}</dd>
    </div>
  );
}
