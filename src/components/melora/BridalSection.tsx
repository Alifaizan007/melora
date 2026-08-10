import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { videos } from "./videos";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    n: "I",
    title: "The Consultation",
    copy:
      "A thoughtful conversation around your wedding, outfit, jewellery, preferences, venue and the way you want to feel when you see yourself.",
  },
  {
    n: "II",
    title: "The Preparation",
    copy:
      "Skin-first preparation designed for comfort, longevity and a smooth, breathable finish that wears beautifully through the day.",
  },
  {
    n: "III",
    title: "The Artistry",
    copy:
      "Every feature is refined with intention — balanced definition, thoughtful colour and detail that enhances without overpowering.",
  },
  {
    n: "IV",
    title: "The Reveal",
    copy:
      "A finished bridal look that feels elevated, photographs beautifully and still feels completely like you.",
  },
];

export function BridalSection({ onBook }: { onBook: () => void }) {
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
      gsap.from(".bridal-kicker", {
        y: 16,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
        },
      });

      gsap.from(".bridal-heading > span", {
        yPercent: 112,
        opacity: 0,
        stagger: 0.08,
        duration: 1.05,
        ease: "expo.out",
        scrollTrigger: {
          trigger: root,
          start: "top 75%",
        },
      });

      gsap.from(".bridal-copy", {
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
        .toArray<HTMLElement>(".step-item")
        .forEach((item, index) => {
          gsap.from(item, {
            y: 36,
            opacity: 0,
            scale: 0.985,
            duration: 0.9,
            delay: index * 0.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: item,
              start: "top 90%",
            },
          });
        });

      if (!mobile && !lowPower) {
        gsap.to(".bridal-video", {
          yPercent: -7,
          scale: 1.07,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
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
          `perspective(1450px) rotateX(${cy * -0.8}deg) rotateY(${cx * 1.05}deg) translate3d(${cx * 4}px, ${cy * 3}px, 0)`;
      }

      if (glowRef.current) {
        glowRef.current.style.transform =
          `translate3d(${cx * 30}px, ${cy * 22}px, 0)`;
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
      id="bridal"
      ref={rootRef}
      className="relative w-full overflow-hidden bg-[#f8f2eb] text-[#2b2019]"
      style={{ scrollMarginTop: "84px" }}
    >
      <div className="pointer-events-none absolute inset-0">
        <div
          ref={glowRef}
          className="absolute -left-[16rem] top-[10%] hidden h-[38rem] w-[38rem] rounded-full opacity-70 blur-3xl md:block"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.98), rgba(239,217,199,.50) 46%, transparent 72%)",
          }}
        />

        <div
          className="absolute -right-[17rem] bottom-[8%] hidden h-[36rem] w-[36rem] rounded-full opacity-55 blur-3xl md:block"
          style={{
            background:
              "radial-gradient(circle, rgba(236,193,186,.38), rgba(241,220,202,.18) 50%, transparent 72%)",
          }}
        />

        <div
          className="absolute inset-0 opacity-[0.10]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(91,66,49,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(91,66,49,.05) 1px, transparent 1px)",
            backgroundSize: "88px 88px",
          }}
        />
      </div>

      {/* editorial bridal feature */}
      <div className="relative mx-auto max-w-[1480px] px-5 pt-20 md:px-10 md:pt-28 lg:px-14">
        <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.35fr] lg:gap-10">
          <div className="relative z-20 order-2 lg:order-1">
            <div className="bridal-kicker flex items-center gap-3">
              <span className="text-[0.56rem] tracking-[0.38em] uppercase text-[#a47b57] md:text-[0.62rem]">
                The Bridal Signature
              </span>
              <span className="h-px w-12 bg-gradient-to-r from-[#b98b63]/60 to-transparent" />
            </div>

            <h2
              className="bridal-heading mt-5 font-serif leading-[0.9] tracking-[-0.045em]"
              style={{
                fontSize: "clamp(3rem, 6.1vw, 6.35rem)",
              }}
            >
              <span className="block overflow-hidden">
                <span className="block font-light">
                  For the day
                </span>
              </span>

              <span className="block overflow-hidden">
                <span className="block italic text-[#ad8058]">
                  that should still feel like you.
                </span>
              </span>
            </h2>

            <p
              className="bridal-copy mt-6 max-w-[470px] font-light leading-relaxed text-[#6d594c]/72 md:mt-8"
              style={{
                fontSize: "clamp(0.96rem, 1.16vw, 1.08rem)",
              }}
            >
              Bespoke bridal makeup created around your features, outfit and celebration — designed to wear comfortably, photograph beautifully and still feel unmistakably like you.
            </p>

            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
              <button
                onClick={onBook}
                className="group relative inline-flex min-h-[52px] items-center gap-3 overflow-hidden rounded-full border border-[#2a2019]/10 bg-[#241a15] px-8 py-4 text-[0.66rem] font-medium tracking-[0.28em] uppercase text-[#faf5ee] shadow-[0_16px_38px_rgba(48,31,21,.16)] transition-all duration-500 hover:-translate-y-0.5 hover:bg-[#ad8154] hover:shadow-[0_24px_58px_rgba(92,62,40,.20)]"
              >
                <span className="relative z-10">
                  Reserve Your Date
                </span>
                <span className="relative z-10 h-px w-6 bg-[#ead9c3] transition-all duration-500 group-hover:w-10" />
                <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
              </button>

              <div className="flex items-center gap-3 text-[0.54rem] tracking-[0.25em] uppercase text-[#735d4d]/48">
                <span>Destination bookings across India</span>
                <span className="h-px w-8 bg-[#9c795c]/22" />
              </div>
            </div>

            <p className="mt-5 max-w-[470px] text-sm font-light leading-7 text-[#6d594c]/62">
              Based in Haridwar and available for bridal and destination bookings across India. Outstation travel and accommodation are arranged by the client.
            </p>

            <div className="mt-10 grid max-w-[470px] grid-cols-3 gap-3">
              {[
                ["Skin-first", "Comfort"],
                ["Camera-ready", "Every light"],
                ["Personal", "Always"],
              ].map(([title, value]) => (
                <div
                  key={title}
                  className="rounded-[1.1rem] border border-[#856a55]/10 bg-white/48 p-4 shadow-[0_12px_32px_rgba(74,49,33,.05)]"
                >
                  <p className="text-[0.46rem] tracking-[0.22em] uppercase text-[#9f7856]">
                    {title}
                  </p>
                  <p className="mt-2 font-serif text-lg text-[#2b211a]">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            ref={mediaRef}
            className="group relative order-1 min-h-[52svh] md:min-h-[66svh] overflow-hidden rounded-[2rem] border border-white/70 bg-white/30 shadow-[0_34px_110px_rgba(82,54,38,.14),inset_0_0_0_1px_rgba(255,255,255,.55)] lg:order-2 lg:min-h-[82svh] lg:rounded-[2.5rem]"
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            <video
              ref={videoRef}
              src={videos.bridal}
              muted
              loop
              playsInline
              preload="none"
              className="bridal-video absolute inset-0 h-[112%] w-full object-cover"
              style={{
                objectPosition: "center 30%",
                filter:
                  "brightness(1.06) contrast(.94) saturate(.88) sepia(.04)",
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#e8d5c5]/62 via-transparent to-white/12" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f7efe6]/22 via-transparent to-transparent" />
            <div className="absolute inset-5 rounded-[1.45rem] border border-white/40 md:inset-6 md:rounded-[1.9rem]" />

            <div className="absolute left-6 top-6 rounded-full border border-white/45 bg-white/35 px-4 py-2 md:left-8 md:top-8">
              <p className="text-[0.5rem] tracking-[0.3em] uppercase text-[#735d4d]/62">
                Bridal Makeup · Melora Luxe
              </p>
            </div>

            <div className="absolute inset-x-6 bottom-6 rounded-[1.45rem] border border-white/55 bg-[#fffaf4]/74 p-5 shadow-[0_18px_55px_rgba(78,52,36,.10)] md:inset-x-auto md:bottom-8 md:left-8 md:w-[420px] md:p-6">
              <p className="text-[0.5rem] tracking-[0.28em] uppercase text-[#a27a55]">
                The Melora Bridal Signature
              </p>
              <p className="mt-2 font-serif text-3xl font-light leading-[0.95] text-[#2b211a] md:text-4xl">
                Softly refined.
                <span className="block italic text-[#ab7d55]">
                  Made to last.
                </span>
              </p>
              <p className="mt-3 text-xs leading-5 text-[#6b594b]/62 md:text-sm">
                A refined balance of skin, tone and detail — created to stay comfortable and camera-ready through every ritual, portrait and celebration.
              </p>
            </div>

            <div className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/22 to-transparent opacity-0 transition-all duration-1000 group-hover:translate-x-[430%] group-hover:opacity-100" />
          </div>
        </div>
      </div>

      {/* bridal process */}
      <div className="relative mx-auto max-w-[1480px] px-5 py-24 md:px-10 md:py-32 lg:px-14">
        <div className="mb-9 grid items-end gap-6 border-b border-[#795f4d]/10 pb-6 md:mb-12 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="text-[0.54rem] tracking-[0.32em] uppercase text-[#a07854]">
              The Bridal Journey
            </p>

            <h3 className="mt-3 max-w-[700px] font-serif text-3xl font-light leading-[0.98] tracking-[-0.03em] text-[#2c211a] md:text-5xl">
              From your first conversation
              <span className="block italic text-[#ad8058]">
                to the final reveal.
              </span>
            </h3>
          </div>

          <span className="hidden text-[0.52rem] tracking-[0.28em] uppercase text-[#765f4e]/40 md:block">
            Four considered chapters
          </span>
        </div>

        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
          {STEPS.map((step) => (
            <li
              key={step.n}
              className="step-item group relative min-h-[240px] overflow-hidden rounded-[1.55rem] border border-[#836953]/10 bg-white/56 p-6 shadow-[0_15px_50px_rgba(79,53,37,.055)] transition-all duration-500 hover:-translate-y-1.5 hover:border-[#b88b63]/24 hover:bg-white/78 hover:shadow-[0_28px_76px_rgba(79,53,37,.11)] md:p-7"
            >
              <div className="flex items-start justify-between gap-5">
                <span className="font-serif text-4xl italic text-[#ae8259] md:text-5xl">
                  {step.n}
                </span>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#826653]/12 bg-[#faf5ef]/72 text-sm text-[#8d6a4d]/55 transition-all duration-300 group-hover:border-[#ae8058]/30 group-hover:bg-[#ae8058] group-hover:text-white">
                  ↗
                </span>
              </div>

              <div className="mt-8">
                <h4
                  className="font-serif font-light tracking-[-0.025em] text-[#2c211a] transition-colors duration-300 group-hover:text-[#a87850]"
                  style={{
                    fontSize:
                      "clamp(1.75rem, 2.5vw, 2.75rem)",
                  }}
                >
                  {step.title}
                </h4>

                <p className="mt-3 max-w-md text-[0.94rem] font-light leading-6 text-[#6d594c]/66">
                  {step.copy}
                </p>
              </div>

              <div className="absolute inset-x-6 bottom-6 h-px overflow-hidden bg-[#7c6350]/8 md:inset-x-7">
                <div className="h-full w-0 bg-gradient-to-r from-[#c59a72] via-[#af8058] to-transparent transition-all duration-700 group-hover:w-full" />
              </div>

              <div
                className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(circle, rgba(226,190,168,.34), transparent 70%)",
                }}
              />
            </li>
          ))}
        </ol>

        <div className="mt-8 overflow-hidden rounded-[1.8rem] border border-[#876b55]/10 bg-gradient-to-r from-[#eddccf]/60 via-[#f7eee6]/74 to-[#f2e0d5]/55 p-6 shadow-[0_18px_58px_rgba(78,52,36,.07)] md:mt-10 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
          <div>
            <p className="text-[0.52rem] tracking-[0.3em] uppercase text-[#a07854]">
              Bridal & Destination Enquiries
            </p>

            <p className="mt-2 max-w-[650px] font-serif text-2xl font-light leading-[1.02] text-[#2c211a] md:text-4xl">
              Plan your bridal look with a
              <span className="italic text-[#ad8058]">
                {" "}
                personal consultation.
              </span>
            </p>
          </div>

          <button
            onClick={onBook}
            className="group relative mt-6 inline-flex min-h-[52px] items-center gap-3 overflow-hidden rounded-full border border-[#2a2019]/10 bg-[#241a15] px-8 py-4 text-[0.66rem] font-medium tracking-[0.28em] uppercase text-[#faf5ee] shadow-[0_14px_34px_rgba(48,31,21,.14)] transition-all duration-500 hover:-translate-y-0.5 hover:bg-[#ad8154] hover:shadow-[0_22px_50px_rgba(92,62,40,.18)] md:mt-0"
          >
            <span className="relative z-10">
              Check Availability
            </span>
            <span className="relative z-10 h-px w-6 bg-[#ead9c3] transition-all duration-500 group-hover:w-10" />
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .step-item {
            transform: none !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .bridal-video,
          .step-item,
          .bridal-heading,
          .bridal-copy {
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
