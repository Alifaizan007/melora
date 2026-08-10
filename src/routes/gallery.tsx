import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/melora/PageShell";
import {
  CATEGORIES,
  listPublicGallery,
  listPublicTestimonials,
} from "@/lib/content.functions";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Bridal & Occasion Makeup Gallery | Melora Luxe" },
      {
        name: "description",
        content:
          "Explore bridal, engagement, reception, occasion and editorial makeup by Melora Luxe — based in Haridwar and available for bookings across India.",
      },
      { property: "og:title", content: "Gallery · Melora Luxe" },
      {
        property: "og:description",
        content: "A living collection of Melora brides, celebrations, transformations and editorial beauty.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  const listGallery = useServerFn(listPublicGallery);
  const listTestimonials = useServerFn(listPublicTestimonials);
  const [category, setCategory] = useState("");
  const [visibleCount, setVisibleCount] = useState(12);
  const [selected, setSelected] = useState<any | null>(null);

  const galleryQ = useQuery({
    queryKey: ["public-gallery", category],
    queryFn: () =>
      listGallery({ data: { category: category || undefined, page: 1, pageSize: 36 } }),
  });

  const testimonialQ = useQuery({
    queryKey: ["public-testimonials-gallery"],
    queryFn: () => listTestimonials({ data: { page: 1, pageSize: 12 } }),
  });

  const items = galleryQ.data?.rows ?? [];
  const shown = useMemo(() => items.slice(0, visibleCount), [items, visibleCount]);
  const testimonials = testimonialQ.data?.rows ?? [];

  return (
    <PageShell>
      <section className="relative mx-auto max-w-[1480px] px-5 pb-24 pt-32 md:px-10 md:pb-32 md:pt-40 lg:px-14">
        <p className="text-[0.56rem] tracking-[0.36em] uppercase text-[#9f7752]">Real Brides · Real Celebrations</p>
        <h1 className="mt-4 max-w-4xl font-serif font-light leading-[0.92] tracking-[-0.045em] text-[#241b16]" style={{ fontSize: "clamp(2.6rem, 8vw, 6.2rem)" }}>
          A living collection of
          <span className="block italic text-[#ad8058]">Melora moments.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-base font-light leading-8 text-[#6c594b]/70">
          Bridal, engagement, reception, occasion and editorial makeup by Manisha Kumari — created in Haridwar and at celebrations across India.
        </p>
        <p className="mt-3 max-w-2xl text-sm font-light leading-7 text-[#6c594b]/56">
          Destination bookings are available across India. Outstation travel and accommodation are arranged by the client.
        </p>

        <div className="mt-10 flex flex-wrap gap-2">
          <button onClick={() => { setCategory(""); setVisibleCount(12); }} className={`rounded-full border px-4 py-2 text-[0.55rem] tracking-[0.2em] uppercase transition ${category === "" ? "border-[#251b16] bg-[#251b16] text-[#fffaf5]" : "border-[#765f4e]/12 bg-white/52 text-[#655347]/64 hover:border-[#b68860]/30"}`}>All</button>
          {CATEGORIES.map((value) => (
            <button key={value} onClick={() => { setCategory(value); setVisibleCount(12); }} className={`rounded-full border px-4 py-2 text-[0.55rem] tracking-[0.2em] uppercase transition ${category === value ? "border-[#251b16] bg-[#251b16] text-[#fffaf5]" : "border-[#765f4e]/12 bg-white/52 text-[#655347]/64 hover:border-[#b68860]/30"}`}>{value}</button>
          ))}
        </div>

        {galleryQ.isError && <div className="mt-8 rounded-xl border border-[#c98e94]/20 bg-[#fff1f2]/76 px-4 py-3 text-sm text-[#a65f66]">{(galleryQ.error as Error).message}</div>}

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {shown.map((item: any, index: number) => (
            <button key={item.id} onClick={() => setSelected(item)} className="group relative overflow-hidden rounded-[1.6rem] border border-white/65 bg-white/45 text-left shadow-[0_18px_50px_rgba(78,52,36,.07)]">
              <div className={index % 5 === 0 ? "aspect-[3/4]" : "aspect-[4/5]"}>
                {item.media_type === "video" ? (
                  <video src={item.public_url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                ) : (
                  <img src={item.public_url} alt={item.alt_text || item.title || "Melora Luxe bridal makeup"} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
                )}
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2d2119]/76 via-[#2d2119]/20 to-transparent p-5 pt-16 text-[#fffaf5]">
                <p className="text-[0.48rem] tracking-[0.25em] uppercase text-[#f0d5bb]/84">{item.category || "Melora Luxe"}</p>
                {item.title && <p className="mt-1 font-serif text-xl">{item.title}</p>}
              </div>
            </button>
          ))}
        </div>

        {!galleryQ.isLoading && items.length === 0 && (
          <div className="mt-10 rounded-[1.4rem] border border-white/70 bg-white/50 p-10 text-center">
            <p className="font-serif text-2xl text-[#241b16]">New work is being curated.</p>
            <p className="mt-2 text-sm text-[#6c594b]/60">Published bridal, occasion and destination work will appear here automatically.</p>
          </div>
        )}

        {visibleCount < items.length && (
          <div className="mt-8 text-center">
            <button onClick={() => setVisibleCount((value) => value + 12)} className="rounded-full border border-[#765f4e]/14 bg-white/56 px-6 py-3 text-[0.58rem] tracking-[0.24em] uppercase text-[#5f4d40]/74 transition hover:border-[#b68860]/34 hover:text-[#a97d54]">Load More</button>
          </div>
        )}
      </section>

      <section className="border-t border-[#765f4e]/10 bg-[#f7efe7]/72">
        <div className="mx-auto max-w-[1480px] px-5 py-20 md:px-10 md:py-28 lg:px-14">
          <p className="text-[0.54rem] tracking-[0.34em] uppercase text-[#9f7752]">Client Love</p>
          <h2 className="mt-4 max-w-3xl font-serif font-light leading-[0.95] tracking-[-0.04em] text-[#241b16]" style={{ fontSize: "clamp(2.2rem, 5vw, 4.5rem)" }}>
            Words from the women
            <span className="block italic text-[#ad8058]">who wore Melora.</span>
          </h2>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {testimonials.map((item: any) => (
              <article key={item.id} className="rounded-[1.5rem] border border-white/70 bg-white/58 p-7 shadow-[0_18px_55px_rgba(78,52,36,.055)] md:p-9">
                <p className="font-serif text-2xl font-light leading-relaxed text-[#2b211a] md:text-3xl">“{item.testimonial}”</p>
                <div className="mt-7 flex items-center gap-3">
                  {item.client_image_url && <img src={item.client_image_url} alt="" loading="lazy" className="h-12 w-12 rounded-full object-cover" />}
                  <div>
                    <p className="font-serif text-lg text-[#2b211a]">{item.client_name}</p>
                    <p className="text-[0.54rem] tracking-[0.18em] uppercase text-[#a07955]">{[item.occasion, item.city].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {!testimonialQ.isLoading && testimonials.length === 0 && <p className="mt-8 text-sm text-[#6c594b]/55">Published client notes will appear here automatically.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-[1480px] px-5 pb-24 md:px-10 md:pb-32 lg:px-14">
        <div className="flex flex-col items-start gap-4 border-t border-[#765f4e]/12 pt-10 md:flex-row md:items-center md:justify-between">
          <p className="max-w-lg text-sm font-light leading-7 text-[#6c594b]/65">Explore current work on Instagram, or share your date and destination to begin a personal booking enquiry.</p>
          <div className="flex flex-wrap gap-3">
            <a href="https://www.instagram.com/melora.luxe_/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#765f4e]/14 bg-white/56 px-5 py-3 text-[0.58rem] tracking-[0.26em] uppercase text-[#5f4d40]/78 transition-all hover:border-[#b68860]/34 hover:text-[#a97d54]">@melora.luxe_</a>
            <Link to="/book" className="rounded-full bg-[#251b16] px-5 py-3 text-[0.58rem] tracking-[0.26em] uppercase text-[#faf5ee] shadow-[0_10px_28px_rgba(45,29,19,.14)] transition-all hover:bg-[#ad8154]">Reserve Your Date</Link>
          </div>
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#1d1511]/92 p-4" role="dialog" aria-modal="true" onClick={() => setSelected(null)}>
          <button onClick={() => setSelected(null)} className="absolute right-4 top-4 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs tracking-[0.2em] uppercase text-white">Close</button>
          <div className="max-h-[90vh] max-w-[92vw] overflow-hidden rounded-[1.4rem]" onClick={(event) => event.stopPropagation()}>
            {selected.media_type === "video" ? (
              <video src={selected.public_url} controls autoPlay playsInline preload="metadata" className="max-h-[90vh] max-w-[92vw]" />
            ) : (
              <img src={selected.public_url} alt={selected.alt_text || selected.title || "Melora Luxe gallery"} className="max-h-[90vh] max-w-[92vw] object-contain" />
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
