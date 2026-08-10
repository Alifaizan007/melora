import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/melora/PageShell";
import { brand } from "@/components/melora/videos";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About · Melora Luxe — Manisha Kumari, Bridal & Occasion Makeup Artist" },
      {
        name: "description",
        content:
          "Meet Manisha Kumari, the artist behind Melora Luxe — a bridal and occasion makeup artist based in Haridwar and available for destination bookings across India.",
      },
      { property: "og:title", content: "About · Melora Luxe" },
      {
        property: "og:description",
        content:
          "The artistry of Manisha Kumari — bridal and occasion makeup from Haridwar, available for destination bookings across India.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "About · Melora Luxe" },
      {
        name: "twitter:description",
        content:
          "The studio of Manisha Kumari — luxury bridal and occasion makeup artistry, based in Haridwar.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PageShell>
      <section className="relative mx-auto max-w-[1480px] px-5 pb-16 pt-32 md:px-10 md:pt-40 lg:px-14">
        <p className="text-[0.56rem] tracking-[0.36em] uppercase text-[#9f7752]">
          Meet the Artist
        </p>

        <div className="mt-6 grid gap-10 md:grid-cols-[1.2fr_0.8fr] md:gap-14">
          <div>
            <h1
              className="font-serif font-light leading-[0.92] tracking-[-0.045em] text-[#241b16]"
              style={{ fontSize: "clamp(2.6rem, 7.6vw, 6rem)" }}
            >
              Beauty that feels
              <span className="block italic text-[#ad8058]">
                like you.
              </span>
            </h1>

            <div className="mt-8 max-w-xl space-y-5 text-base font-light leading-8 text-[#6c594b]/75">
              <p>
                Melora Luxe is the artistry of{" "}
                <span className="text-[#241b16]">
                  Manisha Kumari
                </span>{" "}
                — a bridal and occasion makeup artist based in
                Haridwar. Her approach is personal from the first
                conversation, with every look created around the
                woman wearing it rather than a fixed template.
              </p>
              <p>
                The Melora signature begins with skin-first preparation,
                thoughtful colour and balanced definition. The goal is
                simple: makeup that photographs beautifully, wears
                comfortably and still lets your features feel like
                your own — whether it is a wedding, engagement,
                reception, party or editorial shoot.
              </p>
              <p>
                Bookings are available in Haridwar and for destination
                celebrations across India. For outstation bookings,
                travel and accommodation arrangements are borne by the
                client.
              </p>
            </div>
          </div>

          <aside className="rounded-[1.8rem] border border-white/70 bg-white/60 p-6 shadow-[0_22px_65px_rgba(78,52,36,.07)] backdrop-blur-2xl md:p-8">
            <p className="text-[0.5rem] tracking-[0.3em] uppercase text-[#a07955]">
              At a Glance
            </p>
            <dl className="mt-5 space-y-4 text-sm text-[#5f4d40]/78">
              {[
                ["Artist", "Manisha Kumari"],
                ["Studio", "Haridwar, Uttarakhand"],
                ["Specialty", "Bridal · Occasion · Editorial"],
                ["Travel", "Destination bookings across India"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex items-baseline justify-between gap-4 border-b border-[#765f4e]/10 pb-3"
                >
                  <dt className="text-[0.5rem] tracking-[0.28em] uppercase text-[#9f7752]">
                    {k}
                  </dt>
                  <dd className="font-serif text-base text-[#241b16]">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                to="/book"
                className="block rounded-full bg-[#251b16] px-5 py-3 text-center text-[0.58rem] tracking-[0.26em] uppercase text-[#faf5ee] transition-all hover:bg-[#ad8154]"
              >
                Check Your Date
              </Link>
              <a
                href={brand.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-full border border-[#765f4e]/14 bg-white/56 px-5 py-3 text-center text-[0.58rem] tracking-[0.26em] uppercase text-[#5f4d40]/78 hover:border-[#b68860]/34 hover:text-[#a97d54]"
              >
                WhatsApp Manisha
              </a>
            </div>
          </aside>
        </div>

        <div className="mt-20 grid gap-4 md:grid-cols-3 md:gap-6">
          {[
            [
              "Skin first",
              "Every look begins with thoughtful skin preparation so the finish feels comfortable, refined and made to last.",
            ],
            [
              "Camera ready",
              "Makeup is balanced to read beautifully in person, in natural light, under venue lighting and on camera.",
            ],
            [
              "Personal by design",
              "No copy-paste looks. Every appointment is shaped around your features, outfit, jewellery, occasion and personal style.",
            ],
          ].map(([title, body]) => (
            <div
              key={title}
              className="rounded-[1.4rem] border border-white/65 bg-white/50 p-6 shadow-[0_14px_40px_rgba(78,52,36,.05)]"
            >
              <p className="text-[0.48rem] tracking-[0.28em] uppercase text-[#a07955]">
                {title}
              </p>
              <p className="mt-3 text-sm font-light leading-7 text-[#6c594b]/72">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
