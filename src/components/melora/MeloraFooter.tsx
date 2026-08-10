import { Link } from "@tanstack/react-router";
import { brand } from "./videos";

const FOOTER_LINKS = [
  { label: "Artistry", to: "/artistry" as const },
  { label: "Transformation", to: "/transformation" as const },
  { label: "Bridal", to: "/bridal" as const },
  { label: "Gallery", to: "/gallery" as const },
  { label: "About", to: "/about" as const },
  { label: "Reserve Your Date", to: "/book" as const },
];

export function MeloraFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative w-full overflow-hidden border-t border-[#7a6250]/10 bg-[#f5ede5] text-[#2b211a]">
      {/* soft editorial background */}
      <div className="pointer-events-none absolute inset-0">
        <div
          className="absolute -left-[17rem] top-[-12rem] h-[38rem] w-[38rem] rounded-full opacity-70 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.98), rgba(238,216,199,.48) 46%, transparent 72%)",
          }}
        />

        <div
          className="absolute -right-[17rem] bottom-[-15rem] h-[38rem] w-[38rem] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(235,194,185,.38), rgba(242,220,203,.18) 50%, transparent 72%)",
          }}
        />

        <div
          className="absolute inset-0 opacity-[0.09]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(92,68,52,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(92,68,52,.05) 1px, transparent 1px)",
            backgroundSize: "88px 88px",
          }}
        />

        <div className="absolute inset-x-[7%] top-0 h-px bg-gradient-to-r from-transparent via-[#c59a73]/30 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[1480px] px-5 py-16 md:px-10 md:py-20 lg:px-14">
        {/* statement + enquiry card */}
        <div className="grid gap-10 border-b border-[#785f4d]/10 pb-12 md:grid-cols-[1.15fr_0.85fr] md:gap-12 md:pb-14">
          <div>
            <p className="text-[0.54rem] tracking-[0.34em] uppercase text-[#a07955]">
              Melora Luxe · Haridwar · Available Across India
            </p>

            <h2
              className="mt-4 max-w-3xl font-serif font-light leading-[0.92] tracking-[-0.04em] text-[#2b211a]"
              style={{
                fontSize: "clamp(2.8rem, 5.3vw, 5rem)",
              }}
            >
              Beauty, refined with
              <span className="block italic text-[#ad8058]">
                intention.
              </span>
            </h2>

            <p className="mt-6 max-w-xl text-sm font-light leading-7 text-[#6c594b]/64 md:text-base">
              Bridal and occasion makeup by Manisha Kumari — based in
              Haridwar and available for destination bookings across
              India, with every look created to feel personal, refined
              and unmistakably yours.
            </p>
          </div>

          <div className="flex items-end md:justify-end">
            <div className="w-full max-w-md rounded-[1.8rem] border border-white/68 bg-white/56 p-6 shadow-[0_22px_70px_rgba(78,52,36,.08),inset_0_0_0_1px_rgba(255,255,255,.5)] backdrop-blur-2xl md:p-7">
              <p className="text-[0.5rem] tracking-[0.3em] uppercase text-[#a07955]">
                Private Enquiries
              </p>

              <a
                href={`mailto:${brand.email}`}
                className="mt-3 block break-all font-serif text-xl font-light text-[#2b211a] transition-colors hover:text-[#aa7d55] md:text-2xl"
              >
                {brand.email}
              </a>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={brand.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#765f4e]/12 bg-white/42 px-4 py-2.5 text-[0.58rem] tracking-[0.24em] uppercase text-[#5f4d40]/66 transition-all duration-300 hover:border-[#b68860]/30 hover:bg-white/72 hover:text-[#a97d54]"
                >
                  WhatsApp
                </a>

                <a
                  href={brand.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[#765f4e]/12 bg-white/42 px-4 py-2.5 text-[0.58rem] tracking-[0.24em] uppercase text-[#5f4d40]/66 transition-all duration-300 hover:border-[#b68860]/30 hover:bg-white/72 hover:text-[#a97d54]"
                >
                  Instagram
                </a>

                <Link
                  to="/track"
                  className="rounded-full border border-[#765f4e]/12 bg-white/42 px-4 py-2.5 text-[0.58rem] tracking-[0.24em] uppercase text-[#5f4d40]/66 transition-all duration-300 hover:border-[#b68860]/30 hover:bg-white/72 hover:text-[#a97d54]"
                >
                  Track Booking
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* nav + studio */}
        <div className="grid gap-10 py-10 md:grid-cols-12 md:gap-12 md:py-12">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                })
              }
              className="group inline-flex items-baseline gap-2 font-serif text-2xl tracking-[0.23em] text-[#2b211a] transition-opacity hover:opacity-75 md:text-3xl"
              aria-label="Back to top"
            >
              <span>MELORA</span>
              <span className="italic tracking-[0.14em] text-[#aa7e55]">
                LUXE
              </span>
            </button>

            <p className="mt-4 max-w-sm text-sm font-light leading-6 text-[#6d594b]/52">
              Bridal, engagement and occasion makeup with a calm,
              considered and highly personal experience — in Haridwar
              and at destinations across India.
            </p>

            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                })
              }
              className="mt-6 inline-flex items-center gap-3 text-[0.52rem] tracking-[0.27em] uppercase text-[#896b52]/48 transition-colors hover:text-[#a97d54]"
            >
              Back to top
              <span className="h-px w-8 bg-[#9c7859]/25" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-2">
            <div>
              <p className="mb-4 text-[0.52rem] tracking-[0.3em] uppercase text-[#a07955]">
                Explore
              </p>

              <ul className="space-y-3 text-sm text-[#5f4d40]/60">
                {FOOTER_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="transition-colors hover:text-[#a97d54]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}

                <li>
                  <Link
                    to="/track"
                    className="transition-colors hover:text-[#a97d54]"
                  >
                    Track My Booking
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="mb-4 text-[0.52rem] tracking-[0.3em] uppercase text-[#a07955]">
                Studio
              </p>

              <ul className="space-y-3 text-sm text-[#5f4d40]/60">
                <li>Haridwar, Uttarakhand</li>

                <li>
                  <a
                    href={`mailto:${brand.email}`}
                    className="break-all transition-colors hover:text-[#a97d54]"
                  >
                    {brand.email}
                  </a>
                </li>

                <li>
                  <a
                    href={brand.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#a97d54]"
                  >
                    WhatsApp
                  </a>
                </li>

                <li className="leading-6">
                  Destination bookings across India
                  <span className="block text-[#5f4d40]/45">
                    Travel & accommodation by client
                  </span>
                </li>

                <li>
                  <a
                    href={brand.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-[#a97d54]"
                  >
                    @{brand.instagram}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* bottom strip */}
        <div className="flex flex-col gap-4 border-t border-[#785f4d]/10 pt-6 text-[0.52rem] tracking-[0.22em] uppercase text-[#6b5749]/34 md:flex-row md:items-center md:justify-between">
          <span>
            © {year} {brand.name}. All rights reserved.
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Haridwar · India-wide destination bookings</span>
            <span className="hidden h-1 w-1 rounded-full bg-[#b38660]/35 sm:block" />
            <span>Crafted with care.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
