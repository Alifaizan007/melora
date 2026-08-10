import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { brand } from "./videos";

const LINKS = [
  { label: "Artistry", to: "/artistry" as const },
  { label: "Transformation", to: "/transformation" as const },
  { label: "Bridal", to: "/bridal" as const },
  { label: "Gallery", to: "/gallery" as const },
  { label: "About", to: "/about" as const },
] as const;

export function MeloraNav({
  menuOpen,
  setMenuOpen,
}: {
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  useEffect(() => {
    let raf = 0;
    let lastScrolled = false;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const next = y > 36;
      if (next !== lastScrolled) {
        lastScrolled = next;
        setScrolled(next);
      }

      const height =
        document.documentElement.scrollHeight - window.innerHeight;
      const p = height > 0 ? Math.max(0, Math.min(1, y / height)) : 0;
      if (progressRef.current)
        progressRef.current.style.transform = `scaleX(${p})`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const isActive = (to: string) =>
    pathname === to || pathname.startsWith(`${to}/`);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "pt-3 md:pt-4" : "pt-3 md:pt-5"
        }`}
      >
        <div className="mx-auto max-w-[1480px] px-4 md:px-8 lg:px-10">
          <div
            className={`relative flex items-center justify-between rounded-full border px-4 transition-all duration-500 md:px-5 ${
              scrolled
                ? "border-white/70 bg-[#fffaf5]/78 py-2.5 shadow-[0_14px_45px_rgba(75,50,34,.10)]"
                : "border-white/48 bg-[#fffaf5]/36 py-3 shadow-[0_12px_35px_rgba(75,50,34,.05)]"
            }`}
          >
            <div
              className="pointer-events-none absolute inset-0 rounded-full opacity-70"
              style={{
                background:
                  "linear-gradient(120deg, rgba(255,255,255,.68), rgba(255,255,255,.16) 42%, rgba(229,202,181,.10))",
              }}
            />

            <Link
              to="/"
              onClick={() => setMenuOpen(false)}
              aria-label="MELORA LUXE — home"
              className="group relative z-10 inline-flex items-baseline gap-2 font-serif text-base tracking-[0.25em] text-[#281d17] transition-opacity hover:opacity-80 md:text-xl"
            >
              <span>MELORA</span>
              <span className="italic tracking-[0.15em] text-[#aa7e55]">
                LUXE
              </span>
            </Link>

            <nav className="relative z-10 hidden items-center gap-1 lg:flex">
              <div className="flex items-center gap-1 rounded-full border border-[#755d4c]/8 bg-white/38 p-1 shadow-[inset_0_0_0_1px_rgba(255,255,255,.35)]">
                {LINKS.map((link) => {
                  const active = isActive(link.to);
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`group relative rounded-full px-3.5 py-2.5 text-[0.58rem] tracking-[0.22em] uppercase transition-all duration-300 ${
                        active
                          ? "bg-white/76 text-[#9f754e] shadow-[0_8px_22px_rgba(80,53,36,.06)]"
                          : "text-[#665347]/62 hover:bg-white/52 hover:text-[#2b211a]"
                      }`}
                    >
                      <span className="relative z-10">{link.label}</span>
                      <span
                        className={`absolute bottom-1 left-1/2 h-px -translate-x-1/2 bg-[#b5875d] transition-all duration-300 ${
                          active
                            ? "w-4 opacity-100"
                            : "w-0 opacity-0 group-hover:w-3 group-hover:opacity-60"
                        }`}
                      />
                    </Link>
                  );
                })}

                <Link
                  to="/track"
                  className={`rounded-full px-3.5 py-2.5 text-[0.58rem] tracking-[0.22em] uppercase transition-all duration-300 ${
                    isActive("/track")
                      ? "bg-white/76 text-[#9f754e]"
                      : "text-[#665347]/62 hover:bg-white/52 hover:text-[#2b211a]"
                  }`}
                >
                  Track
                </Link>
              </div>

              <Link
                to="/book"
                className="group relative ml-2 inline-flex min-h-[44px] items-center gap-3 overflow-hidden rounded-full border border-[#2c2019]/8 bg-[#251b16] px-5 py-2.5 text-[0.6rem] font-medium tracking-[0.23em] uppercase text-[#faf5ee] shadow-[0_10px_28px_rgba(45,29,19,.14)] transition-all duration-500 hover:-translate-y-px hover:bg-[#ad8154] hover:shadow-[0_16px_38px_rgba(88,59,38,.19)]"
              >
                <span className="relative z-10">Reserve</span>
                <span className="relative z-10 h-px w-5 bg-[#ead9c3] transition-all duration-500 group-hover:w-7" />
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
              </Link>
            </nav>

            <button
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="relative z-10 flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-[5px] rounded-full border border-[#755d4c]/10 bg-white/48 text-[#2b211a] shadow-[0_8px_22px_rgba(78,52,36,.06)] transition-all hover:border-[#b5875d]/28 hover:bg-white/72 lg:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span
                className={`h-px w-5 bg-[#2b211a] transition-transform duration-300 ${
                  menuOpen ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`h-px w-5 bg-[#2b211a] transition-opacity duration-300 ${
                  menuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`h-px w-5 bg-[#2b211a] transition-transform duration-300 ${
                  menuOpen ? "-translate-y-[6px] -rotate-45" : ""
                }`}
              />
            </button>
          </div>

          <div className="mx-6 h-px overflow-hidden rounded-full bg-[#725a49]/8">
            <div
              ref={progressRef}
              className="h-full origin-left bg-gradient-to-r from-[#d1a57b] via-[#b5845b] to-[#8e6748]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        className={`fixed inset-0 z-40 transition-all duration-500 lg:hidden ${
          menuOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        style={{
          paddingTop: "env(safe-area-inset-top)",
          paddingBottom: "env(safe-area-inset-bottom)",
        }}
      >
        <div className="absolute inset-0 bg-[#f8f1e9]/96" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 20% 18%, rgba(255,255,255,.92), transparent 32%), radial-gradient(circle at 82% 76%, rgba(235,197,188,.34), transparent 42%)",
          }}
        />

        <div className="relative flex h-full flex-col justify-between overflow-y-auto px-7 pb-10 pt-28">
          <div>
            <p className="text-[0.54rem] tracking-[0.34em] uppercase text-[#9d7653]">
              Navigation
            </p>

            <div className="mt-6 border-t border-[#765f4e]/10">
              {LINKS.map((link, index) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className="group flex w-full items-center justify-between border-b border-[#765f4e]/10 py-4 text-left"
                >
                  <span className="font-serif text-[1.9rem] font-light leading-none text-[#2b211a] transition-colors group-hover:text-[#aa7d55]">
                    {link.label}
                  </span>
                  <span className="text-[0.54rem] tracking-[0.25em] text-[#765f4e]/36">
                    0{index + 1}
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-7 grid gap-3">
              <Link
                to="/book"
                onClick={() => setMenuOpen(false)}
                className="block min-h-[52px] w-full rounded-full bg-[#251b16] px-8 py-4 text-center text-[0.66rem] font-medium tracking-[0.28em] uppercase text-[#faf5ee] shadow-[0_12px_32px_rgba(47,31,21,.14)]"
              >
                Check Your Date
              </Link>

              <Link
                to="/track"
                onClick={() => setMenuOpen(false)}
                className="block min-h-[52px] w-full rounded-full border border-[#765f4e]/14 bg-white/42 px-8 py-4 text-center text-[0.64rem] tracking-[0.27em] uppercase text-[#5f4d40]/72"
              >
                Track My Booking
              </Link>
            </div>
          </div>

          <div className="border-t border-[#765f4e]/10 pt-5">
            <div className="flex items-center justify-between gap-4 text-[0.58rem] tracking-[0.22em] uppercase text-[#655347]/45">
              <a
                href={brand.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-[#a97d54]"
              >
                Instagram
              </a>
              <span>Haridwar · Across India</span>
            </div>

            <a
              href={`mailto:${brand.email}`}
              className="mt-3 block text-sm text-[#5f4d40]/65 transition-colors hover:text-[#a97d54]"
            >
              {brand.email}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
