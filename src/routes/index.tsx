import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { MeloraNav } from "@/components/melora/MeloraNav";
import { HeroSection } from "@/components/melora/HeroSection";
import { MeloraFooter } from "@/components/melora/MeloraFooter";
import { useLenis } from "@/components/melora/useLenis";
import { videos } from "@/components/melora/videos";
import { listPublicGallery, listPublicTestimonials } from "@/lib/content.functions";

const SITE_URL = "https://melora-luxe.lovable.app/";

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "MELORA LUXE",
  description:
    "Luxury bridal and occasion makeup by Manisha Kumari, based in Haridwar and available for destination bookings across India.",
  image: SITE_URL,
  url: SITE_URL,
  email: "luxemelora@gmail.com",
  telephone: "+91-81258-67716",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Haridwar",
    addressRegion: "Uttarakhand",
    addressCountry: "IN",
  },
  areaServed: {
    "@type": "Country",
    name: "India",
  },
  sameAs: [
    "https://www.instagram.com/melora.luxe_/",
    "https://wa.me/918125867716",
  ],
  founder: { "@type": "Person", name: "Manisha Kumari" },
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Melora Luxe | Bridal & Occasion Makeup Artist in Haridwar · India" },
      {
        name: "description",
        content:
          "Luxury bridal and occasion makeup by Manisha Kumari, based in Haridwar and available for destination bookings across India.",
      },
      {
        property: "og:title",
        content: "Melora Luxe — Bridal & Occasion Makeup · Available Across India",
      },
      {
        property: "og:description",
        content:
          "Bespoke bridal and occasion makeup by Manisha Kumari, based in Haridwar and available across India.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: SITE_URL },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "Melora Luxe — Luxury Makeup Artistry in Haridwar",
      },
      {
        name: "twitter:description",
        content:
          "Luxury bridal and occasion makeup artistry by Manisha Kumari in Haridwar.",
      },
      { name: "theme-color", content: "#f4eee5" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap",
      },
      { rel: "canonical", href: SITE_URL },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(JSON_LD),
      },
    ],
  }),
  component: Home,
});

function LoadingScreen({ done }: { done: boolean }) {
  const particles = [
    ["18%", "34%", "0ms", "6px"],
    ["28%", "58%", "120ms", "4px"],
    ["39%", "29%", "220ms", "5px"],
    ["50%", "67%", "340ms", "4px"],
    ["62%", "37%", "460ms", "6px"],
    ["73%", "59%", "560ms", "4px"],
    ["81%", "31%", "680ms", "5px"],
  ] as const;

  return (
    <div
      className={`melora-loader fixed inset-0 z-[200] overflow-hidden ${
        done ? "melora-loader--done pointer-events-none" : ""
      }`}
      aria-hidden={done}
    >
      <div className="absolute inset-0 bg-[#f4eee5]" />

      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 42%, rgba(255,255,255,.98) 0%, rgba(246,239,231,.96) 34%, rgba(229,213,195,.92) 72%, rgba(218,197,176,.92) 100%)",
        }}
      />

      <div className="pointer-events-none absolute inset-0 hidden md:block">
        <div
          className="absolute left-1/2 top-1/2 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.95), rgba(229,198,172,.32) 52%, transparent 74%)",
          }}
        />
      </div>

      {/* Split-curtain panels: they peel away at the very end. */}
      <div className="melora-curtain melora-curtain-left absolute inset-y-0 left-0 w-1/2 bg-[#f4eee5]" />
      <div className="melora-curtain melora-curtain-right absolute inset-y-0 right-0 w-1/2 bg-[#f4eee5]" />

      <div className="relative flex h-full flex-col items-center justify-center px-6">
        <p className="melora-loader-kicker text-[0.5rem] tracking-[0.5em] uppercase text-[#9d7857] md:text-[0.58rem]">
          Bridal Artistry · Haridwar
        </p>

        <div className="relative mt-7 h-36 w-[19rem] md:h-44 md:w-[27rem]">
          {/* Soft halo / powder ring */}
          <div className="melora-loader-ring absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#b88b65]/18 md:h-36 md:w-36" />
          <div className="melora-loader-ring melora-loader-ring-2 absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4b393]/22 md:h-28 md:w-28" />

          {/* Animated makeup stroke */}
          <div className="melora-stroke absolute left-[9%] top-1/2 h-[4px] w-[82%] -translate-y-1/2 origin-left overflow-hidden rounded-full">
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#bd8a61]/80 to-transparent" />
          </div>

          {/* Brush */}
          <div className="melora-brush absolute left-[2%] top-1/2 -translate-y-1/2">
            <svg
              width="126"
              height="58"
              viewBox="0 0 126 58"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="h-auto w-[96px] drop-shadow-[0_10px_18px_rgba(80,52,37,.16)] md:w-[126px]"
            >
              <defs>
                <linearGradient
                  id="meloraHair"
                  x1="2"
                  y1="7"
                  x2="51"
                  y2="49"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#E7CFBE" />
                  <stop offset=".45" stopColor="#BE8B76" />
                  <stop offset="1" stopColor="#765344" />
                </linearGradient>

                <linearGradient
                  id="meloraFerrule"
                  x1="49"
                  y1="7"
                  x2="82"
                  y2="51"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#E6C69E" />
                  <stop offset=".42" stopColor="#B7865C" />
                  <stop offset="1" stopColor="#886246" />
                </linearGradient>

                <linearGradient
                  id="meloraHandle"
                  x1="78"
                  y1="5"
                  x2="123"
                  y2="52"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#382820" />
                  <stop offset=".5" stopColor="#211915" />
                  <stop offset="1" stopColor="#120E0C" />
                </linearGradient>
              </defs>

              <path
                d="M3 29.1C12.8 10.8 29.2 5 48.6 7.3C54.2 8 57.4 12.1 58.2 17.3L60.4 31.6C61.3 37.4 57.7 42.8 52.1 44.3C32.2 49.6 16.1 44.6 3 29.1Z"
                fill="url(#meloraHair)"
              />

              <path
                d="M51.4 8.9L69 6.2C74.1 5.4 78.8 8.7 79.9 13.7L84.2 33.8C85.3 38.8 82 43.8 77 44.8L60.3 48.2L51.4 8.9Z"
                fill="url(#meloraFerrule)"
              />

              <path
                d="M78.7 13.1L118.2 3.7C122.6 2.6 126.7 6.6 125.6 11L116.8 48.7C115.7 53.2 110.5 55.2 106.8 52.6L82.4 35.2L78.7 13.1Z"
                fill="url(#meloraHandle)"
              />

              <path
                d="M11 28.8C24.1 31.3 38.8 29.3 51.4 23.2"
                stroke="rgba(255,255,255,.40)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />

              <path
                d="M61.2 14.8L72.4 12.8"
                stroke="rgba(255,255,255,.34)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          {/* Powder particles */}
          {particles.map(([left, top, delay, size], index) => (
            <span
              key={index}
              className="melora-powder absolute rounded-full bg-[#c89b73]/60 shadow-[0_0_12px_rgba(193,145,103,.18)]"
              style={{
                left,
                top,
                width: size,
                height: size,
                animationDelay: delay,
              }}
            />
          ))}
        </div>

        {/* Logo reveal */}
        <div className="melora-loader-logo-wrap -mt-2 text-center">
          <p className="melora-loader-logo font-serif text-[2.15rem] tracking-[0.22em] text-[#211813] md:text-[4rem]">
            MELORA{" "}
            <span className="italic tracking-[0.12em] text-[#b4875f]">
              LUXE
            </span>
          </p>

          <p className="melora-loader-sub mt-4 text-[0.48rem] tracking-[0.28em] uppercase text-[#2b211b]/38 md:text-[0.55rem]">
            Preparing your beauty experience
          </p>

          <div className="melora-loader-progress mx-auto mt-5 h-px w-36 overflow-hidden bg-[#7d6049]/12 md:w-44">
            <span className="block h-full w-full origin-left bg-gradient-to-r from-[#b98a61] via-[#d5b18c] to-[#936b4d]" />
          </div>
        </div>
      </div>

      <style>{`
        .melora-loader {
          opacity: 1;
          visibility: visible;
          transition:
            opacity .45s ease .35s,
            visibility 0s linear .8s;
        }

        .melora-loader--done {
          opacity: 0;
          visibility: hidden;
        }

        .melora-curtain {
          z-index: 30;
          pointer-events: none;
          opacity: 0;
        }

        .melora-loader--done .melora-curtain {
          opacity: 1;
        }

        .melora-loader--done .melora-curtain-left {
          animation: meloraCurtainLeft .8s cubic-bezier(.22,.78,.25,1) forwards;
        }

        .melora-loader--done .melora-curtain-right {
          animation: meloraCurtainRight .8s cubic-bezier(.22,.78,.25,1) forwards;
        }

        .melora-loader-kicker {
          animation: meloraFadeUp .72s ease-out both;
        }

        .melora-loader-ring {
          animation: meloraRingPulse 1.6s ease-in-out infinite;
        }

        .melora-loader-ring-2 {
          animation-delay: .18s;
        }

        .melora-brush {
          animation: meloraBrushRitual 1.7s cubic-bezier(.22,.8,.25,1) infinite;
          will-change: transform;
        }

        .melora-stroke {
          animation: meloraStrokeReveal 1.7s cubic-bezier(.22,.8,.25,1) infinite;
          will-change: transform, opacity;
        }

        .melora-powder {
          opacity: 0;
          animation: meloraPowderBurst 1.7s ease-out infinite;
          will-change: transform, opacity;
        }

        .melora-loader-logo-wrap {
          animation: meloraLogoWrap .9s ease-out .18s both;
        }

        .melora-loader-logo {
          background:
            linear-gradient(90deg, #211813 0%, #211813 46%, #b4875f 51%, #211813 58%, #211813 100%);
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          animation: meloraLogoShimmer 2.2s ease-in-out infinite;
        }

        .melora-loader-sub {
          animation: meloraFadeUp .8s ease-out .32s both;
        }

        .melora-loader-progress > span {
          animation: meloraProgress 1.9s cubic-bezier(.22,.8,.25,1) infinite;
        }

        @keyframes meloraBrushRitual {
          0% {
            transform: translate3d(0, -50%, 0) rotate(-9deg) scale(.96);
          }
          48% {
            transform: translate3d(178px, -50%, 0) rotate(4deg) scale(1.02);
          }
          64% {
            transform: translate3d(202px, -50%, 0) rotate(1deg) scale(1);
          }
          100% {
            transform: translate3d(0, -50%, 0) rotate(-9deg) scale(.96);
          }
        }

        @keyframes meloraStrokeReveal {
          0% {
            transform: translateY(-50%) scaleX(.03);
            opacity: .12;
          }
          50% {
            transform: translateY(-50%) scaleX(1);
            opacity: .9;
          }
          68% {
            transform: translateY(-50%) scaleX(1);
            opacity: .55;
          }
          100% {
            transform: translateY(-50%) scaleX(.03);
            opacity: .12;
          }
        }

        @keyframes meloraPowderBurst {
          0% {
            opacity: 0;
            transform: translate3d(0, 7px, 0) scale(.6);
          }
          34% {
            opacity: .8;
          }
          100% {
            opacity: 0;
            transform: translate3d(14px, -24px, 0) scale(1.25);
          }
        }

        @keyframes meloraRingPulse {
          0%, 100% {
            opacity: .22;
            transform: translate(-50%, -50%) scale(.88);
          }
          50% {
            opacity: .7;
            transform: translate(-50%, -50%) scale(1.08);
          }
        }

        @keyframes meloraFadeUp {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes meloraLogoWrap {
          from {
            opacity: 0;
            transform: translateY(12px) scale(.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes meloraLogoShimmer {
          0%, 100% {
            background-position: 100% 0;
          }
          50% {
            background-position: 0% 0;
          }
        }

        @keyframes meloraProgress {
          0% {
            transform: scaleX(.05);
            opacity: .28;
          }
          65% {
            transform: scaleX(.88);
            opacity: .8;
          }
          100% {
            transform: scaleX(1);
            opacity: .3;
          }
        }

        @keyframes meloraCurtainLeft {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-102%);
          }
        }

        @keyframes meloraCurtainRight {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(102%);
          }
        }

        @media (max-width: 767px) {
          .melora-brush {
            animation-duration: 1.45s;
          }

          .melora-stroke,
          .melora-powder {
            animation-duration: 1.45s;
          }

          @keyframes meloraBrushRitual {
            0% {
              transform: translate3d(0, -50%, 0) rotate(-9deg) scale(.96);
            }
            50% {
              transform: translate3d(132px, -50%, 0) rotate(4deg) scale(1.01);
            }
            68% {
              transform: translate3d(148px, -50%, 0) rotate(1deg) scale(1);
            }
            100% {
              transform: translate3d(0, -50%, 0) rotate(-9deg) scale(.96);
            }
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .melora-loader-kicker,
          .melora-loader-ring,
          .melora-brush,
          .melora-stroke,
          .melora-powder,
          .melora-loader-logo-wrap,
          .melora-loader-logo,
          .melora-loader-sub,
          .melora-loader-progress > span,
          .melora-curtain {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}

function AmbientLuxuryField() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[#f5efe7]" />
      <div
        className="absolute -left-[18rem] top-[-12rem] hidden h-[45rem] w-[45rem] rounded-full opacity-70 blur-3xl md:block"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,.96), rgba(236,222,204,.58) 44%, transparent 72%)",
        }}
      />
      <div
        className="absolute -right-[20rem] top-[28vh] hidden h-[52rem] w-[52rem] rounded-full opacity-55 blur-3xl md:block"
        style={{
          background:
            "radial-gradient(circle, rgba(255,248,235,.92), rgba(206,177,139,.24) 48%, transparent 72%)",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(73,53,39,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(73,53,39,.06) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          maskImage:
            "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
        }}
      />
    </div>
  );
}

type Teaser = {
  eyebrow: string;
  title: string;
  italic: string;
  body: string;
  video: string;
  to: "/artistry" | "/transformation" | "/bridal";
  cta: string;
};

const TEASERS: Teaser[] = [
  {
    eyebrow: "The Signature",
    title: "Beauty designed",
    italic: "around you.",
    body: "From bridal mornings to engagement, reception and occasion looks, every Melora composition is shaped around your features, outfit, jewellery, lighting and the way you want to feel.",
    video: videos.artistry,
    to: "/artistry",
    cta: "Explore Artistry",
  },
  {
    eyebrow: "Before · After",
    title: "Still you.",
    italic: "Only elevated.",
    body: "A considered transformation built through preparation, balance and precise detail — never masking your features, only refining what is already yours.",
    video: videos.transformation,
    to: "/transformation",
    cta: "Watch the Transformation",
  },
  {
    eyebrow: "The Bridal Experience",
    title: "Made for your day.",
    italic: "Remembered long after.",
    body: "Bespoke bridal artistry created for comfort, longevity and every photograph in between — available for weddings and destination celebrations across India.",
    video: videos.bridal,
    to: "/bridal",
    cta: "Discover Bridal",
  },
];

function TeaserSection({ teaser, index }: { teaser: Teaser; index: number }) {
  const reverse = index % 2 === 1;
  return (
    <section className="relative mx-auto max-w-[1480px] px-5 py-16 md:px-10 md:py-24 lg:px-14 lg:py-28">
      <div
        className={`grid gap-8 md:gap-14 lg:grid-cols-2 lg:items-center ${
          reverse ? "lg:[&>*:first-child]:order-2" : ""
        }`}
      >
        <div className="relative overflow-hidden rounded-[1.6rem] border border-white/70 bg-white/40 shadow-[0_20px_60px_rgba(78,52,36,.09)] md:rounded-[2.2rem]">
          <div className="aspect-[4/5] md:aspect-[5/6]">
            <video
              src={teaser.video}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
              style={{
                filter:
                  "brightness(1.04) contrast(.94) saturate(.9) sepia(.03)",
              }}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#ead8ca]/45 via-transparent to-transparent" />
        </div>

        <div>
          <p className="text-[0.54rem] tracking-[0.34em] uppercase text-[#9f7752]">
            {teaser.eyebrow}
          </p>
          <h2
            className="mt-4 font-serif font-light leading-[0.94] tracking-[-0.04em] text-[#241b16]"
            style={{ fontSize: "clamp(2.4rem, 6vw, 4.6rem)" }}
          >
            {teaser.title}
            <span className="block italic text-[#ad8058]">
              {teaser.italic}
            </span>
          </h2>
          <p className="mt-5 max-w-md text-base font-light leading-7 text-[#6c594b]/72 md:leading-8">
            {teaser.body}
          </p>
          <Link
            to={teaser.to}
            className="group mt-8 inline-flex items-center gap-3 text-[0.62rem] tracking-[0.28em] uppercase text-[#a97d54] transition-colors hover:text-[#8c6338]"
          >
            <span>{teaser.cta}</span>
            <span className="h-px w-10 bg-[#a97d54]/50 transition-all duration-300 group-hover:w-16 group-hover:bg-[#8c6338]" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Home() {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const listGallery = useServerFn(listPublicGallery);
  const listTestimonials = useServerFn(listPublicTestimonials);

  const recentWorkQ = useQuery({
    queryKey: ["home-featured-gallery"],
    queryFn: () => listGallery({ data: { featured: true, page: 1, pageSize: 4 } }),
  });

  const clientLoveQ = useQuery({
    queryKey: ["home-featured-testimonials"],
    queryFn: () => listTestimonials({ data: { featured: true, page: 1, pageSize: 2 } }),
  });

  useLenis(!menuOpen);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const timer = setTimeout(() => setLoaded(true), mobile ? 1800 : 2200);
    return () => clearTimeout(timer);
  }, []);

  const openBooking = () => navigate({ to: "/book" });

  return (
    <>
      <LoadingScreen done={loaded} />

      <div className="relative min-h-screen overflow-x-clip bg-[#f5efe7] text-[#241b16]">
        <AmbientLuxuryField />

        <main className="relative z-10">
          <MeloraNav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

          <HeroSection onBook={openBooking} />

          {TEASERS.map((t, i) => (
            <TeaserSection key={t.to} teaser={t} index={i} />
          ))}

          {/* Recent work + Client Love */}
          <section className="relative mx-auto max-w-[1480px] px-5 py-16 md:px-10 md:py-24 lg:px-14">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[0.5rem] tracking-[0.3em] uppercase text-[#a07955]">Real Brides · Real Celebrations</p>
                <h3 className="mt-3 font-serif font-light leading-[0.95] tracking-[-0.035em] text-[#241b16]" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)" }}>A living collection of Melora.</h3>
              </div>
              <Link to="/gallery" className="inline-flex items-center gap-3 text-[0.58rem] tracking-[0.24em] uppercase text-[#a97d54]">View the Gallery<span className="h-px w-10 bg-[#a97d54]/50" /></Link>
            </div>

            {(recentWorkQ.data?.rows ?? []).length > 0 ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
                {(recentWorkQ.data?.rows ?? []).map((item: any) => (
                  <Link key={item.id} to="/gallery" className="group relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border border-white/65 bg-white/45 shadow-[0_16px_44px_rgba(78,52,36,.06)]">
                    {item.media_type === "video" ? (
                      <video src={item.public_url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                    ) : (
                      <img src={item.public_url} alt={item.alt_text || item.title || "Melora Luxe recent work"} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#2d2119]/60 to-transparent p-3 pt-10"><p className="text-[0.45rem] tracking-[0.18em] uppercase text-[#fffaf5]/76">{item.category || "Melora Luxe"}</p></div>
                  </Link>
                ))}
              </div>
            ) : (
              <Link to="/gallery" className="block rounded-[1.6rem] border border-white/65 bg-white/50 p-8 shadow-[0_16px_44px_rgba(78,52,36,.06)]">
                <p className="font-serif text-2xl text-[#241b16]">New work is being curated.</p>
                <p className="mt-2 text-sm text-[#6c594b]/62">Published bridal, occasion and destination work will appear here automatically.</p>
              </Link>
            )}

            <div className="mt-6 grid gap-5 md:grid-cols-[1.35fr_.65fr]">
              <div className="rounded-[1.6rem] border border-white/65 bg-white/52 p-7 shadow-[0_16px_44px_rgba(78,52,36,.06)] md:p-9">
                <p className="text-[0.5rem] tracking-[0.3em] uppercase text-[#a07955]">Client Love</p>
                <h3 className="mt-3 max-w-xl font-serif text-2xl font-light leading-tight text-[#241b16] md:text-3xl">
                  Words from the women who wore Melora.
                </h3>
                {(clientLoveQ.data?.rows ?? []).length > 0 ? (
                  <div className="mt-4 grid gap-5 md:grid-cols-2">
                    {(clientLoveQ.data?.rows ?? []).map((item: any) => (
                      <blockquote key={item.id}>
                        <p className="font-serif text-xl font-light leading-relaxed text-[#2b211a] md:text-2xl">“{item.testimonial}”</p>
                        <footer className="mt-4 text-[0.52rem] tracking-[0.18em] uppercase text-[#a07955]">{item.client_name}{[item.occasion, item.city].filter(Boolean).length > 0 ? ` · ${[item.occasion, item.city].filter(Boolean).join(" · ")}` : ""}</footer>
                      </blockquote>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-[#6c594b]/58">Published client notes will appear here automatically.</p>
                )}
              </div>

              <Link to="/about" className="group rounded-[1.6rem] border border-white/65 bg-white/50 p-7 shadow-[0_16px_44px_rgba(78,52,36,.06)] transition hover:-translate-y-1 md:p-9">
                <p className="text-[0.5rem] tracking-[0.3em] uppercase text-[#a07955]">Meet the Artist</p>
                <h3 className="mt-3 font-serif text-2xl font-light text-[#241b16]">Manisha Kumari</h3>
                <p className="mt-3 text-sm leading-7 text-[#6c594b]/64">Haridwar-based makeup artist specialising in bridal and occasion beauty, with destination bookings available across India.</p>
                <span className="mt-5 inline-flex items-center gap-3 text-[0.55rem] tracking-[0.22em] uppercase text-[#a97d54]">Meet Manisha<span className="h-px w-8 bg-[#a97d54]/50 transition-all group-hover:w-12" /></span>
              </Link>
            </div>
          </section>

          {/* Closing CTA */}
          <section className="relative mx-auto max-w-[1480px] px-5 py-20 md:px-10 md:py-28 lg:px-14">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-white/70 via-white/40 to-[#f2dbc4]/50 p-10 shadow-[0_30px_90px_rgba(78,52,36,.10)] backdrop-blur-2xl md:p-16">
              <p className="text-[0.54rem] tracking-[0.34em] uppercase text-[#9f7752]">
                Reserve Your Date
              </p>
              <h2
                className="mt-4 max-w-2xl font-serif font-light leading-[0.94] tracking-[-0.04em] text-[#241b16]"
                style={{ fontSize: "clamp(2.2rem, 5.6vw, 4.4rem)" }}
              >
                Your celebration deserves
                <span className="block italic text-[#ad8058]">
                  something personal.
                </span>
              </h2>
              <p className="mt-5 max-w-lg text-base font-light leading-7 text-[#6c594b]/72 md:leading-8">
                Tell Manisha about your occasion, location and the look
                you have in mind. Every enquiry is personally reviewed
                before availability is confirmed.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/book"
                  className="rounded-full bg-[#251b16] px-8 py-4 text-[0.62rem] tracking-[0.28em] uppercase text-[#faf5ee] shadow-[0_14px_36px_rgba(45,29,19,.16)] transition-all hover:-translate-y-0.5 hover:bg-[#ad8154]"
                >
                  Begin Your Enquiry
                </Link>
                <Link
                  to="/track"
                  className="rounded-full border border-[#765f4e]/14 bg-white/56 px-8 py-4 text-[0.62rem] tracking-[0.28em] uppercase text-[#5f4d40]/78 transition-all hover:border-[#b68860]/34 hover:text-[#a97d54]"
                >
                  Track Existing Booking
                </Link>
              </div>
            </div>
          </section>

          <MeloraFooter />

          {!menuOpen && (
            <div
              className="fixed inset-x-0 bottom-0 z-40 border-t border-[#3a2c23]/10 bg-[#f8f3ec]/96 px-4 py-3 shadow-[0_-10px_28px_rgba(91,65,46,.06)] md:hidden"
              style={{
                paddingBottom:
                  "calc(env(safe-area-inset-bottom) + 0.75rem)",
              }}
            >
              <Link
                to="/book"
                className="block min-h-[50px] w-full rounded-full border border-[#b89464]/25 bg-[#201814] px-6 py-3 text-center text-[0.66rem] tracking-[0.28em] uppercase text-[#f8f1e8] shadow-[0_12px_30px_rgba(32,24,20,.16)] transition-all active:scale-[0.99]"
              >
                Reserve Your Date
              </Link>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
