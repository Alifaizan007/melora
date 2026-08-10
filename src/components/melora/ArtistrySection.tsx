import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { videos } from "./videos";

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    n: "01",
    title: "Bridal Signature",
    eyebrow: "Wedding Day",
    copy:
      "Bespoke bridal makeup shaped around your features, outfit, jewellery and the atmosphere of your wedding day — refined, comfortable and made to photograph beautifully.",
  },
  {
    n: "02",
    title: "Engagement & Reception",
    eyebrow: "Soft Glam",
    copy:
      "Luminous, polished makeup for engagements and receptions — balanced for portraits, changing light and hours of celebration.",
  },
  {
    n: "03",
    title: "Occasion & Party",
    eyebrow: "Celebrations",
    copy:
      "Sangeet, cocktail, party and milestone looks with elegant definition, modern glow and a finish designed to stay comfortable through the celebration.",
  },
  {
    n: "04",
    title: "Editorial & Personal",
    eyebrow: "Editorial & Portrait",
    copy:
      "Editorial, portrait and personal makeup with the same considered Melora approach — tailored to your features, styling and creative direction.",
  },
];

export function ArtistrySection() {
  const rootRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const lowPower =
      (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) ||
      (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) ||
      nav.connection?.saveData === true;

    const video = videoRef.current;
    const observer =
      video &&
      new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) video.play().catch(() => {});
          else video.pause();
        },
        { threshold: 0.05, rootMargin: "160px 0px" },
      );
    if (video && observer) observer.observe(video);

    if (reduced) {
      return () => observer?.disconnect();
    }

    const ctx = gsap.context(() => {
      gsap.from(".artistry-kicker", {
        y: 16,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
        },
      });

      gsap.from(".artistry-heading > span", {
        yPercent: 115,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: {
          trigger: root,
          start: "top 74%",
        },
      });

      gsap.from(".artistry-copy", {
        y: 22,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 72%",
        },
      });

      gsap.utils
        .toArray<HTMLElement>(".svc-card")
        .forEach((card, index) => {
          gsap.from(card, {
            y: 42,
            opacity: 0,
            scale: 0.985,
            duration: 0.95,
            delay: index * 0.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 90%",
            },
          });
        });

      if (!mobile && !lowPower) {
        gsap.to(".artistry-video", {
          yPercent: -8,
          scale: 1.07,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(mediaRef.current, {
          y: -20,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.1,
          },
        });
      }
    }, root);

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let idleFrames = 0;

    const onMove = (event: MouseEvent) => {
      const rect = root.getBoundingClientRect();

      tx =
        ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      ty =
        ((event.clientY - rect.top) / rect.height - 0.5) * 2;

      idleFrames = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      idleFrames = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const tick = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;

      if (mediaRef.current) {
        mediaRef.current.style.transform =
          `perspective(1400px) rotateX(${cy * -0.8}deg) rotateY(${cx * 1.05}deg) translate3d(${cx * 4}px, ${cy * 3}px, 0)`;
      }

      if (glowRef.current) {
        glowRef.current.style.transform =
          `translate3d(${cx * 26}px, ${cy * 18}px, 0)`;
      }

      if (
        Math.abs(tx - cx) < 0.001 &&
        Math.abs(ty - cy) < 0.001
      ) {
        idleFrames += 1;
      } else {
        idleFrames = 0;
      }

      if (idleFrames > 6) {
        raf = 0;
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    if (!mobile && !lowPower) {
      root.addEventListener("mousemove", onMove, { passive: true });
      root.addEventListener("mouseleave", onLeave);
    }

    return () => {
      ctx.revert();
      root.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, []);

  return (
    <section
      id="artistry"
      ref={rootRef}
      className="relative w-full overflow-hidden bg-[#fbf7f2] py-24 text-[#2b211a] md:py-36"
      style={{ scrollMarginTop: "84px" }}
    >
      {/* soft premium background */}
      <div className="pointer-events-none absolute inset-0">
        <div
          ref={glowRef}
          className="absolute -left-[18rem] top-[8%] hidden h-[38rem] w-[38rem] rounded-full opacity-70 blur-3xl md:block"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.98), rgba(238,218,202,.48) 46%, transparent 72%)",
          }}
        />

        <div
          className="absolute -right-[16rem] bottom-[6%] hidden h-[34rem] w-[34rem] rounded-full opacity-55 blur-3xl md:block"
          style={{
            background:
              "radial-gradient(circle, rgba(236,197,191,.40), rgba(243,224,207,.18) 52%, transparent 72%)",
          }}
        />

        <div
          className="absolute inset-0 opacity-[0.10]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(91,66,49,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(91,66,49,.05) 1px, transparent 1px)",
            backgroundSize: "86px 86px",
          }}
        />

        <div className="absolute inset-x-[6%] top-0 h-px bg-gradient-to-r from-transparent via-[#c29a73]/28 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[1450px] px-5 md:px-10 lg:px-14">
        {/* editorial heading */}
        <div className="grid items-end gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div>
            <div className="artistry-kicker flex items-center gap-3">
              <span className="text-[0.56rem] tracking-[0.38em] uppercase text-[#a27b57] md:text-[0.62rem]">
                Bridal · Occasion · Destination
              </span>
              <span className="h-px w-12 bg-gradient-to-r from-[#b98c63]/60 to-transparent" />
            </div>

            <h2
              className="artistry-heading mt-5 font-serif leading-[0.9] tracking-[-0.045em]"
              style={{
                fontSize: "clamp(3rem, 6vw, 6.3rem)",
              }}
            >
              <span className="block overflow-hidden">
                <span className="block font-light">
                  Makeup, designed
                </span>
              </span>
              <span className="block overflow-hidden">
                <span className="block italic text-[#ad8058]">
                  around you.
                </span>
              </span>
            </h2>
          </div>

          <p
            className="artistry-copy max-w-xl text-[#6d5a4d]/72 font-light leading-relaxed lg:justify-self-end"
            style={{
              fontSize: "clamp(0.96rem, 1.18vw, 1.08rem)",
            }}
          >
            From skin preparation to the final defining touch, each
            look is created around your features, outfit, jewellery,
            lighting and the way you want to feel on the day.
          </p>
        </div>

        {/* feature media + service cards */}
        <div className="mt-12 grid gap-7 lg:mt-16 lg:grid-cols-[0.9fr_1.45fr] lg:gap-8">
          <div
            ref={mediaRef}
            className="group relative min-h-[500px] md:min-h-[620px] overflow-hidden rounded-[2rem] border border-white/70 bg-white/35 shadow-[0_28px_90px_rgba(85,56,39,.13),inset_0_0_0_1px_rgba(255,255,255,.55)] lg:sticky lg:top-28 lg:h-[78vh] lg:min-h-[660px]"
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            <video
              ref={videoRef}
              src={videos.artistry}
              muted
              loop
              playsInline
              preload="none"
              className="artistry-video absolute inset-0 h-[112%] w-full object-cover"
              style={{
                filter:
                  "brightness(1.07) contrast(.94) saturate(.88) sepia(.04)",
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#e9d9ca]/66 via-transparent to-white/14" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f8f1e9]/18 via-transparent to-transparent" />
            <div className="absolute inset-4 rounded-[1.35rem] border border-white/40 md:inset-5 md:rounded-[1.5rem]" />

            <div className="absolute left-5 top-5 rounded-full border border-white/45 bg-white/35 px-4 py-2 md:left-7 md:top-7">
              <p className="text-[0.5rem] tracking-[0.3em] uppercase text-[#765e4d]/62">
                Melora Luxe · Signature Artistry
              </p>
            </div>

            <div className="absolute inset-x-5 bottom-5 rounded-[1.4rem] border border-white/55 bg-[#fffaf5]/74 p-5 shadow-[0_18px_55px_rgba(79,53,37,.10)] md:inset-x-7 md:bottom-7 md:p-6">
              <p className="text-[0.5rem] tracking-[0.28em] uppercase text-[#a27b57]">
                The Melora Method
              </p>
              <p className="mt-2 font-serif text-3xl font-light leading-[0.95] text-[#2a2019]">
                Refined in person.
                <span className="block italic text-[#aa7d55]">
                  Beautiful on camera.
                </span>
              </p>
              <p className="mt-3 max-w-md text-xs leading-5 text-[#6b584b]/62 md:text-sm">
                Skin-first preparation, thoughtful definition and a
                camera-ready finish that still looks soft, polished
                and natural in person.
              </p>
            </div>

            <div className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/22 to-transparent opacity-0 transition-all duration-1000 group-hover:translate-x-[430%] group-hover:opacity-100" />
          </div>

          <div>
            <div className="mb-5 flex items-center justify-between px-1 md:mb-6">
              <p className="text-[0.54rem] tracking-[0.3em] uppercase text-[#765f50]/52">
                Makeup Services
              </p>
              <p className="text-[0.54rem] tracking-[0.28em] uppercase text-[#9c7b5f]/42">
                01 — 04
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
              {SERVICES.map((service) => (
                <article
                  key={service.n}
                  className="svc-card group relative min-h-[310px] overflow-hidden rounded-[1.7rem] border border-[#816550]/10 bg-white/58 p-6 shadow-[0_16px_50px_rgba(81,54,38,.06)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#b78c65]/25 hover:bg-white/78 hover:shadow-[0_26px_70px_rgba(81,54,38,.11)] md:p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[0.48rem] tracking-[0.28em] uppercase text-[#a47a55]">
                        {service.eyebrow}
                      </p>
                      <p className="mt-2 text-[0.58rem] tracking-[0.28em] text-[#7b6453]/40">
                        {service.n}
                      </p>
                    </div>

                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#826754]/12 bg-[#fbf7f2]/72 text-sm text-[#8f6c4e]/58 transition-all duration-300 group-hover:border-[#b2845d]/30 group-hover:bg-[#b2845d] group-hover:text-white">
                      ↗
                    </span>
                  </div>

                  <div className="mt-10">
                    <h3
                      className="font-serif font-light leading-[0.96] tracking-[-0.03em] text-[#2c211a] transition-colors duration-300 group-hover:text-[#a87850]"
                      style={{
                        fontSize:
                          "clamp(1.9rem, 2.7vw, 3.15rem)",
                      }}
                    >
                      {service.title}
                    </h3>

                    <p className="mt-4 text-[0.92rem] font-light leading-6 text-[#6d594c]/66">
                      {service.copy}
                    </p>
                  </div>

                  <div className="absolute inset-x-6 bottom-6 h-px overflow-hidden bg-[#7d6451]/8 md:inset-x-7">
                    <div className="h-full w-0 bg-gradient-to-r from-[#c69a72] via-[#af7e55] to-transparent transition-all duration-700 group-hover:w-full" />
                  </div>

                  <div
                    className="pointer-events-none absolute -right-16 -bottom-20 h-44 w-44 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(225,191,169,.34), transparent 70%)",
                    }}
                  />
                </article>
              ))}
            </div>

            {/* service philosophy strip */}
            <div className="mt-5 grid gap-3 rounded-[1.6rem] border border-[#876b55]/10 bg-[#efe1d5]/48 p-5 shadow-[0_14px_40px_rgba(82,54,38,.05)] sm:grid-cols-3 md:p-6">
              {[
                ["Skin-first", "Comfortable, breathable finish"],
                ["Camera-ready", "Balanced for daylight & flash"],
                ["Personal", "Never copied from a template"],
              ].map(([title, copy]) => (
                <div
                  key={title}
                  className="rounded-[1.1rem] border border-white/45 bg-white/42 p-4"
                >
                  <p className="text-[0.48rem] tracking-[0.24em] uppercase text-[#a27b57]">
                    {title}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#6b584b]/60">
                    {copy}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-5 px-1 text-sm font-light leading-7 text-[#6d594c]/64">
              Based in Haridwar and available for bridal, occasion and destination bookings across India.
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .svc-card {
            transform: none !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .artistry-video,
          .svc-card,
          .artistry-heading,
          .artistry-copy {
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
