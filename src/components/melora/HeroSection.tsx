import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { videos } from "./videos";

gsap.registerPlugin(ScrollTrigger);

const HEADER_OFFSET = 84;

export function HeroSection({ onBook }: { onBook: () => void }) {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;

    const video = videoRef.current;
    const videoObserver =
      video &&
      new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        },
        { threshold: 0.05, rootMargin: "160px 0px" },
      );

    if (video && videoObserver) videoObserver.observe(video);

    root
      .querySelectorAll<HTMLElement>("[data-split]")
      .forEach((element) => {
        if (element.dataset.splitDone) return;

        const words = (element.textContent || "")
          .trim()
          .split(/\s+/);

        element.textContent = "";

        words.forEach((word, index) => {
          const mask = document.createElement("span");
          mask.className =
            "inline-block overflow-hidden align-baseline";

          const inner = document.createElement("span");
          inner.className =
            "hero-word inline-block will-change-transform";
          inner.textContent = word;

          mask.appendChild(inner);
          element.appendChild(mask);

          if (index < words.length - 1) {
            element.appendChild(document.createTextNode(" "));
          }
        });

        element.dataset.splitDone = "1";
      });

    const ctx = gsap.context(() => {
      if (reduced || mobile) {
        gsap.set(
          ".hero-word, .hero-kicker, .hero-copy, .hero-cta, .hero-meta, .hero-scroll, .hero-card",
          {
            y: 0,
            yPercent: 0,
            opacity: 1,
            scale: 1,
          },
        );
        return;
      }

      const intro = gsap.timeline({
        delay: 0.08,
        defaults: { ease: "expo.out" },
      });

      intro
        .from(".hero-kicker", {
          y: 16,
          opacity: 0,
          duration: 0.8,
        })
        .from(
          ".hero-title-1 .hero-word",
          {
            yPercent: 120,
            opacity: 0,
            duration: 1.15,
            stagger: 0.045,
          },
          "-=0.55",
        )
        .from(
          ".hero-title-2 .hero-word",
          {
            yPercent: 120,
            opacity: 0,
            duration: 1.15,
            stagger: 0.045,
          },
          "-=0.98",
        )
        .from(
          ".hero-copy",
          {
            y: 18,
            opacity: 0,
            duration: 0.85,
          },
          "-=0.72",
        )
        .from(
          ".hero-cta",
          {
            y: 16,
            opacity: 0,
            duration: 0.8,
            stagger: 0.08,
          },
          "-=0.65",
        )
        .from(
          ".hero-meta",
          {
            y: 14,
            opacity: 0,
            duration: 0.7,
            stagger: 0.06,
          },
          "-=0.55",
        )
        .from(
          ".hero-card",
          {
            x: 28,
            y: 18,
            opacity: 0,
            scale: 0.97,
            duration: 0.95,
          },
          "-=0.8",
        )
        .from(
          ".hero-scroll",
          {
            opacity: 0,
            duration: 0.65,
          },
          "-=0.35",
        );

      gsap.to(videoRef.current, {
        scale: 1.11,
        yPercent: -4,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      gsap.to(mediaRef.current, {
        y: 42,
        scale: 0.97,
        rotateX: 1.5,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      gsap.to(".hero-copy-shell", {
        y: -46,
        opacity: 0,
        filter: "blur(6px)",
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "22% top",
          end: "78% top",
          scrub: 1,
        },
      });

      gsap.to(".hero-orbit", {
        rotate: 10,
        scale: 1.05,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 1.2,
        },
      });
    }, root);

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let idleFrames = 0;

    const onMove = (event: MouseEvent) => {
      const rect = root.getBoundingClientRect();
      tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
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
      const prevX = cx;
      const prevY = cy;
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;

      if (mediaRef.current) {
        mediaRef.current.style.transform =
          `perspective(1500px) rotateX(${cy * -0.65}deg) rotateY(${cx * 0.9}deg) translate3d(${cx * 5}px, ${cy * 4}px, 0)`;
      }

      if (cardRef.current) {
        cardRef.current.style.transform =
          `perspective(1300px) rotateX(${cy * -0.9}deg) rotateY(${cx * 1.25}deg) translate3d(${cx * 7}px, ${cy * 5}px, 18px)`;
      }

      if (glowRef.current) {
        glowRef.current.style.transform =
          `translate3d(${cx * 28}px, ${cy * 18}px, 0)`;
      }

      // Stop the loop once we've settled — critical for laptop battery/perf.
      if (Math.abs(cx - prevX) < 0.0005 && Math.abs(cy - prevY) < 0.0005) {
        idleFrames++;
      } else {
        idleFrames = 0;
      }

      if (idleFrames > 6) {
        raf = 0;
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    if (!mobile) {
      root.addEventListener("mousemove", onMove, { passive: true });
      root.addEventListener("mouseleave", onLeave);
    }

    return () => {
      ctx.revert();
      root.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      videoObserver?.disconnect();
    };
  }, []);


  const scrollTo = (hash: string) => {
    const target = document.querySelector(
      hash,
    ) as HTMLElement | null;

    if (!target) return;

    window.scrollTo({
      top:
        target.getBoundingClientRect().top +
        window.scrollY -
        HEADER_OFFSET,
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={rootRef}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#f8f2eb] text-[#2b211a]"
      aria-label="Melora Luxe hero"
    >
      {/* luminous editorial background */}
      <div className="absolute inset-0 bg-[#f8f2eb]" />

      <div
        ref={glowRef}
        className="absolute -left-[12rem] top-[8%] hidden h-[34rem] w-[34rem] rounded-full opacity-75 blur-3xl will-change-transform md:block"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,.98), rgba(240,219,202,.50) 48%, transparent 72%)",
        }}
      />

      <div
        className="absolute -right-[14rem] bottom-[3%] hidden h-[36rem] w-[36rem] rounded-full opacity-55 blur-3xl md:block"
        style={{
          background:
            "radial-gradient(circle, rgba(236,194,187,.40), rgba(242,220,203,.16) 52%, transparent 72%)",
        }}
      />

      <div
        className="hero-orbit pointer-events-none absolute right-[8%] top-[11%] hidden h-[34rem] w-[34rem] rounded-full border border-[#b28a65]/10 md:block"
        style={{
          boxShadow:
            "0 0 0 80px rgba(255,255,255,.08), 0 0 0 160px rgba(255,255,255,.035)",
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.095]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(90,67,51,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(90,67,51,.05) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
        }}
      />

      <div className="relative mx-auto grid min-h-[100svh] max-w-[1480px] items-center gap-7 px-5 pb-28 pt-24 md:gap-10 md:px-10 md:pb-20 md:pt-32 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12 lg:px-14">
        {/* copy */}
        <div className="hero-copy-shell relative z-20 order-2 px-1 lg:order-1 lg:px-0">
          <div className="hero-kicker flex items-center gap-3">
            <span className="h-px w-10 bg-gradient-to-r from-[#b58a61]/60 to-transparent" />
            <span className="text-[0.56rem] tracking-[0.38em] uppercase text-[#9f7752] md:text-[0.62rem]">
              Bridal & Occasion Makeup · Available Across India
            </span>
          </div>

          <h1
            className="mt-4 max-w-[760px] font-serif font-light leading-[0.94] tracking-[-0.035em] text-[#281e18] md:mt-6 md:leading-[0.88] md:tracking-[-0.05em]"
            style={{
              fontSize: "clamp(2.8rem, 12vw, 7.7rem)",
            }}
          >
            <span
              data-split
              className="hero-title-1 block"
            >
              Timeless beauty,
            </span>

            <span
              data-split
              className="hero-title-2 mt-1 block italic text-[#ad8058] md:mt-2"
            >
              made unmistakably yours.
            </span>
          </h1>

          <p className="hero-copy mt-5 max-w-[510px] text-[0.92rem] font-light leading-6 text-[#655347]/70 md:mt-8 md:text-[1.08rem] md:leading-8">
            Bespoke bridal and occasion makeup by Manisha Kumari —
            created around your features, your style and your
            celebration, with a refined, camera-ready finish that
            still feels beautifully like you.
          </p>

          <div className="mt-6 flex flex-col items-start gap-3 sm:mt-9 sm:flex-row sm:items-center sm:gap-6">
            <button
              onClick={onBook}
              className="hero-cta group relative hidden min-h-[54px] items-center gap-3 overflow-hidden rounded-full bg-[#251b16] px-8 py-4 text-[0.66rem] font-medium tracking-[0.28em] uppercase text-[#faf5ee] shadow-[0_16px_42px_rgba(47,31,21,.17)] transition-all duration-500 hover:-translate-y-0.5 hover:bg-[#ad8154] hover:shadow-[0_24px_58px_rgba(91,61,40,.21)] sm:inline-flex"
            >
              <span className="relative z-10">
                Reserve Your Date
              </span>

              <span className="relative z-10 h-px w-6 bg-[#ead9c3] transition-all duration-500 group-hover:w-10" />

              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
            </button>

            <button
              onClick={() => scrollTo("#artistry")}
              className="hero-cta group inline-flex min-h-[48px] items-center gap-3 text-[0.62rem] tracking-[0.27em] uppercase text-[#604e41]/66 transition-colors duration-300 hover:text-[#a97d54]"
            >
              <span>Explore the Artistry</span>
              <span className="h-px w-8 bg-[#806957]/26 transition-all duration-300 group-hover:w-12 group-hover:bg-[#a97d54]" />
            </button>
          </div>

          <div className="hero-meta mt-10 hidden max-w-[520px] grid-cols-3 gap-3 sm:grid">
            {[
              ["Bridal", "Bespoke"],
              ["Occasion", "Refined"],
              ["Destination", "Across India"],
            ].map(([title, value]) => (
              <div
                key={title}
                className="rounded-[1.2rem] border border-[#826853]/9 bg-white/45 px-4 py-4 shadow-[0_12px_30px_rgba(72,48,33,.045)] backdrop-blur-md"
              >
                <p className="text-[0.45rem] tracking-[0.24em] uppercase text-[#9e7754]">
                  {title}
                </p>
                <p className="mt-2 font-serif text-lg text-[#2b211a]">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* visual */}
        <div className="relative z-10 order-1 lg:order-2">
          <div
            ref={mediaRef}
            className="relative min-h-[42svh] overflow-hidden rounded-[1.45rem] border border-white/70 bg-white/30 shadow-[0_16px_42px_rgba(82,54,38,.09)] will-change-transform md:min-h-[60svh] md:rounded-[2.2rem] md:shadow-[0_34px_110px_rgba(82,54,38,.14),inset_0_0_0_1px_rgba(255,255,255,.55)] md:backdrop-blur-sm lg:min-h-[78svh] lg:rounded-[2.7rem]"
            style={{
              transformStyle: "preserve-3d",
            }}
          >
            <video
              ref={videoRef}
              src={videos.hero}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                objectPosition: "64% center",
                filter:
                  "brightness(1.06) contrast(.93) saturate(.88) sepia(.04)",
              }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-[#ead8ca]/58 via-transparent to-white/10" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#f8f1e9]/22 via-transparent to-transparent" />

            <div className="pointer-events-none absolute inset-5 hidden rounded-[1.6rem] border border-white/40 md:block md:inset-6 md:rounded-[2rem]" />

            <div className="absolute left-6 top-6 hidden rounded-full border border-white/50 bg-white/36 px-4 py-2 md:block md:left-8 md:top-8">
              <p className="text-[0.49rem] tracking-[0.3em] uppercase text-[#715b4b]/60">
                Melora Luxe · Bridal Artistry
              </p>
            </div>

            <div
              ref={cardRef}
              className="hero-card absolute bottom-6 left-6 right-6 hidden rounded-[1.55rem] border border-white/60 bg-[#fffaf5]/76 p-5 shadow-[0_22px_65px_rgba(76,51,35,.11)] md:block md:backdrop-blur-2xl will-change-transform md:bottom-8 md:left-auto md:right-8 md:w-[390px] md:p-6"
              style={{
                transformStyle: "preserve-3d",
              }}
            >
              <p className="text-[0.48rem] tracking-[0.28em] uppercase text-[#a07955]">
                The Melora Signature
              </p>

              <p className="mt-2 font-serif text-3xl font-light leading-[0.96] text-[#2b211a] md:text-4xl">
                Soft glamour.
                <span className="block italic text-[#ad8058]">
                  Quiet confidence.
                </span>
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#765e4c]/8 pt-4">
                {["Skin-first", "Camera-ready", "Personal"].map(
                  (item) => (
                    <p
                      key={item}
                      className="text-[0.46rem] tracking-[0.18em] uppercase text-[#6d594b]/46"
                    >
                      {item}
                    </p>
                  ),
                )}
              </div>
            </div>

            <div className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/22 to-transparent opacity-0 transition-all duration-1000 hover:translate-x-[430%] hover:opacity-100" />
          </div>

          <div className="hero-meta absolute -bottom-5 left-5 hidden rounded-full border border-white/65 bg-[#fffaf5]/72 px-4 py-2 shadow-[0_14px_34px_rgba(75,50,34,.07)] backdrop-blur-xl md:flex">
            <p className="text-[0.48rem] tracking-[0.26em] uppercase text-[#715b4b]/52">
              Artistry by Manisha Kumari
            </p>
          </div>
        </div>
      </div>

      <div className="hero-scroll pointer-events-none absolute bottom-5 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
        <span className="text-[0.48rem] tracking-[0.34em] uppercase text-[#5f4d40]/36">
          Scroll to discover
        </span>

        <span className="relative block h-10 w-px overflow-hidden bg-[#6e5949]/12">
          <span className="absolute inset-x-0 top-0 h-1/2 bg-[#b4875e] animate-[heroScroll_2.2s_ease-in-out_infinite]" />
        </span>
      </div>

      <style>{`
        @keyframes heroScroll {
          0% { transform: translateY(-110%); }
          60%, 100% { transform: translateY(220%); }
        }

        @media (max-width: 767px) {
          .hero-title-1,
          .hero-title-2 {
            text-wrap: balance;
          }

          .hero-copy-shell,
          .hero-card {
            transform: none !important;
          }

          .hero-copy-shell {
            width: 100%;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-word,
          .hero-cta,
          .hero-scroll,
          .hero-card {
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
