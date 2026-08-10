import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { videos } from "./videos";

gsap.registerPlugin(ScrollTrigger);

const CAPTIONS = [
  {
    at: 0,
    until: 0.3,
    label: "Chapter I",
    text: "The Foundation",
    note: "Thoughtful skin preparation, comfort and balance.",
  },
  {
    at: 0.3,
    until: 0.68,
    label: "Chapter II",
    text: "Refinement, Not Reinvention",
    note: "Tone, structure and detail shaped around your natural features.",
  },
  {
    at: 0.68,
    until: 1.01,
    label: "Chapter III",
    text: "Still You. Only Elevated.",
    note: "A polished, camera-ready finish that never feels overdone.",
  },
];

export function TransformationSection() {
  const rootRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaShellRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [supportsScrub, setSupportsScrub] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [liteMode, setLiteMode] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 768px)");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    const update = () => {
      const nav = navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
      };

      const lowPower =
        (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) ||
        (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) ||
        nav.connection?.saveData === true;

      setIsMobile(media.matches);
      setLiteMode(media.matches || reduced.matches || lowPower);
    };

    update();
    media.addEventListener("change", update);
    reduced.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const video = videoRef.current;
    if (!root || !video) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let duration = 0;
    let ready = false;

    const onMeta = () => {
      duration = video.duration || 0;
      ready = duration > 0.1;

      if (!ready) {
        setSupportsScrub(false);
      }

      ScrollTrigger.refresh();
    };

    video.addEventListener("loadedmetadata", onMeta);

    if (video.readyState >= 1) {
      onMeta();
    }

    const fallbackTimer = window.setTimeout(() => {
      if (!ready) {
        setSupportsScrub(false);
        video.play().catch(() => {});
      }
    }, 3500);

    if (reduced) {
      setSupportsScrub(false);
      video.play().catch(() => {});

      return () => {
        window.clearTimeout(fallbackTimer);
        video.removeEventListener("loadedmetadata", onMeta);
      };
    }

    if (liteMode) {
      setSupportsScrub(false);

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              video.play().catch(() => {});
            } else {
              video.pause();
            }
          });
        },
        { threshold: 0.3 },
      );

      observer.observe(video);

      let mobileRaf = 0;
      let lastProgress = -1;

      const updateProgress = () => {
        mobileRaf = 0;
        const rect = root.getBoundingClientRect();
        const viewport = window.innerHeight;
        const total = Math.max(rect.height - viewport, 1);
        const next = Math.max(0, Math.min(1, -rect.top / total));

        // Avoid forcing a React render for tiny scroll changes.
        if (Math.abs(next - lastProgress) >= 0.035 || next === 0 || next === 1) {
          lastProgress = next;
          setProgress(next);
        }
      };

      const onScroll = () => {
        if (!mobileRaf) mobileRaf = requestAnimationFrame(updateProgress);
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      updateProgress();

      return () => {
        window.clearTimeout(fallbackTimer);
        cancelAnimationFrame(mobileRaf);
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
        video.removeEventListener("loadedmetadata", onMeta);
      };
    }

    let currentProgress = 0;
    let targetProgress = 0;
    let scrubRaf = 0;
    let lastSeek = -1;
    let lastSeekAt = 0;
    let lastRenderedProgress = -1;

    const scrubTick = () => {
      currentProgress += (targetProgress - currentProgress) * 0.14;

      if (ready && duration > 0) {
        const time = Math.max(
          0,
          Math.min(duration - 0.03, currentProgress * duration),
        );

        const now = performance.now();
        if (
          now - lastSeekAt >= 55 &&
          Math.abs(time - lastSeek) > 0.12
        ) {
          lastSeek = time;
          lastSeekAt = now;
          try {
            if ("fastSeek" in video && typeof (video as any).fastSeek === "function") {
              (video as any).fastSeek(time);
            } else {
              video.currentTime = time;
            }
          } catch {
            /* browser may reject mid-metadata */
          }
        }
      }

      if (Math.abs(targetProgress - currentProgress) > 0.0015) {
        scrubRaf = requestAnimationFrame(scrubTick);
      } else {
        scrubRaf = 0;
      }
    };

    const kickScrub = () => {
      if (!scrubRaf) scrubRaf = requestAnimationFrame(scrubTick);
    };

    const ctx = gsap.context(() => {
      const pin = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        pin: stickyRef.current,
        pinSpacing: false,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          targetProgress = self.progress;

          if (
            Math.abs(self.progress - lastRenderedProgress) >= 0.02 ||
            self.progress === 0 ||
            self.progress === 1
          ) {
            lastRenderedProgress = self.progress;
            setProgress(self.progress);
          }

          kickScrub();
        },
      });

      gsap.fromTo(
        frameRef.current,
        {
          rotateX: 5,
          rotateY: -4,
          scale: 0.9,
          y: 46,
          borderRadius: "38px",
        },
        {
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          y: 0,
          borderRadius: "28px",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "top top",
            scrub: 0.6,
          },
        },
      );

      gsap.fromTo(
        ".transformation-editorial",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
            end: "top 40%",
            scrub: 0.8,
          },
        },
      );

      gsap.to(".transformation-side-card", {
        y: -22,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.8,
        },
      });

      return () => pin.kill();
    }, root);

    return () => {
      window.clearTimeout(fallbackTimer);
      if (scrubRaf) cancelAnimationFrame(scrubRaf);
      video.removeEventListener("loadedmetadata", onMeta);
      ctx.revert();
    };
  }, [liteMode]);


  const activeCaption =
    CAPTIONS.find(
      (caption) =>
        progress >= caption.at && progress < caption.until,
    ) ?? CAPTIONS[CAPTIONS.length - 1];

  return (
    <section
      id="transformation"
      ref={rootRef}
      className="relative w-full overflow-hidden bg-[#f7f1e9] text-[#2a2019]"
      style={{
        height: liteMode
          ? isMobile
            ? "150vh"
            : "180vh"
          : "225vh",
        scrollMarginTop: "84px",
      }}
    >
      {/* soft editorial backdrop */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[#f7f1e9]" />

        <div
          ref={glowRef}
          className="absolute left-[4%] top-[10%] hidden h-[34rem] w-[34rem] rounded-full opacity-60 blur-3xl md:block"
          style={{
            background:
              "radial-gradient(circle, rgba(255,255,255,.98), rgba(238,216,197,.48) 46%, transparent 72%)",
          }}
        />

        <div
          className="absolute -right-[15rem] bottom-[4%] hidden h-[38rem] w-[38rem] rounded-full opacity-50 blur-3xl md:block"
          style={{
            background:
              "radial-gradient(circle, rgba(234,195,185,.42), rgba(239,218,198,.22) 48%, transparent 72%)",
          }}
        />

        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(95,70,53,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(95,70,53,.05) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
          }}
        />
      </div>

      <div
        ref={stickyRef}
        className={`h-[100svh] w-full overflow-hidden ${
          liteMode ? "sticky top-0" : "relative"
        }`}
      >
        <div className="absolute inset-0 mx-auto flex max-w-[1500px] items-center px-4 md:px-10 lg:px-14">
          <div className="grid w-full items-center gap-8 lg:grid-cols-[0.8fr_1.55fr] lg:gap-10">
            {/* left editorial narrative */}
            <aside className="transformation-editorial relative z-20 hidden lg:block">
              <p className="text-[0.56rem] tracking-[0.42em] uppercase text-[#a17a53]">
                Transformation · 02
              </p>

              <h2 className="mt-5 max-w-[420px] font-serif text-[clamp(2.8rem,4.4vw,5.6rem)] font-light leading-[0.92] tracking-[-0.04em] text-[#281d17]">
                Transformation,
                <span className="block italic text-[#ae8358]">
                  without losing you.
                </span>
              </h2>

              <p className="mt-6 max-w-[360px] text-sm font-light leading-7 text-[#6d5a4d]/72">
                A considered journey from skin preparation to final detail — enhancing your features with balance, softness and restraint.
              </p>

              <div className="mt-8 flex items-center gap-3">
                <span className="h-px w-9 bg-[#a77d52]/45" />
                <span className="text-[0.54rem] tracking-[0.3em] uppercase text-[#7a6251]/45">
                  Scroll through the transformation
                </span>
              </div>
            </aside>

            {/* video card */}
            <div
              ref={mediaShellRef}
              className="relative min-h-[68svh] w-full [transform-style:preserve-3d] lg:min-h-[76svh]"
            >
              <div
                ref={frameRef}
                className="group relative h-[68svh] w-full overflow-hidden rounded-[1.8rem] border border-white/70 bg-white/30 shadow-[0_34px_95px_rgba(89,61,42,.14),inset_0_0_0_1px_rgba(255,255,255,.55)] lg:h-[76svh] lg:rounded-[2.4rem]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <video
                  ref={videoRef}
                  src={videos.transformation}
                  muted
                  playsInline
                  preload="metadata"
                  autoPlay={!supportsScrub}
                  loop={!supportsScrub}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{
                    filter:
                      "brightness(1.06) contrast(.94) saturate(.88) sepia(.04)",
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-r from-[#f7f0e7]/48 via-transparent to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#ead9c8]/55 via-transparent to-white/12" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_62%_44%,transparent_0%,transparent_34%,rgba(239,223,207,.08)_62%,rgba(228,209,191,.28)_100%)]" />

                <div className="pointer-events-none absolute inset-4 rounded-[1.3rem] border border-white/40 lg:inset-6 lg:rounded-[1.8rem]" />

                <div className="absolute left-6 top-6 z-10 rounded-full border border-white/45 bg-white/35 px-4 py-2 md:left-8 md:top-8">
                  <p className="text-[0.52rem] tracking-[0.32em] uppercase text-[#6d594a]/65">
                    Melora Luxe · Before & After
                  </p>
                </div>

                <div className="absolute right-6 top-6 z-10 hidden rounded-full border border-white/35 bg-white/25 px-4 py-2 md:block md:right-8 md:top-8">
                  <p className="text-[0.52rem] tracking-[0.28em] uppercase text-[#6d594a]/45">
                    Refined in every frame
                  </p>
                </div>

                <div className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 transition-all duration-1000 group-hover:translate-x-[430%] group-hover:opacity-100" />

                {/* caption glass card */}
                <div className="absolute inset-x-5 bottom-5 z-20 md:inset-x-auto md:bottom-8 md:left-8 md:w-[420px]">
                  <div className="rounded-[1.45rem] border border-white/55 bg-[#fffaf4]/72 p-5 shadow-[0_20px_60px_rgba(67,46,33,.10)] md:p-6">
                    <div className="flex items-center gap-3">
                      <span className="h-px w-7 bg-[#aa8054]/55" />
                      <p className="text-[0.52rem] tracking-[0.32em] uppercase text-[#a07851]">
                        {activeCaption.label}
                      </p>
                    </div>

                    <p className="mt-3 font-serif text-3xl font-light leading-none tracking-[-0.03em] text-[#2c211a] md:text-4xl">
                      {activeCaption.text}
                    </p>

                    <p className="mt-3 text-xs leading-5 text-[#6d5a4e]/65 md:text-sm">
                      {activeCaption.note}
                    </p>
                  </div>
                </div>
              </div>

              {/* floating side card */}
              <div className="transformation-side-card absolute -right-4 top-[16%] z-30 hidden w-[170px] rounded-[1.5rem] border border-white/65 bg-[#fffaf5]/78 p-4 shadow-[0_22px_55px_rgba(72,49,34,.10)] xl:block">
                <p className="text-[0.48rem] tracking-[0.28em] uppercase text-[#a07851]">
                  Melora Method
                </p>
                <p className="mt-3 font-serif text-2xl leading-[0.95] text-[#2c211a]">
                  Enhancement
                  <span className="block italic text-[#ad8155]">
                    before excess.
                  </span>
                </p>
                <div className="mt-4 h-px w-full bg-[#7a604d]/10" />
                <p className="mt-3 text-[0.65rem] leading-5 text-[#6b594b]/55">
                  Skin-first prep · balanced definition · camera-ready finish
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* mobile section title */}
        <div className="transformation-editorial absolute left-6 top-24 z-20 max-w-[280px] lg:hidden">
          <p className="text-[0.52rem] tracking-[0.34em] uppercase text-[#9d774f]">
            Transformation · 02
          </p>
          <h2 className="mt-3 font-serif text-[2.3rem] font-light leading-[0.94] tracking-[-0.035em] text-[#291f19]">
            Transformation,
            <span className="block italic text-[#ad8156]">
              without losing you.
            </span>
          </h2>
        </div>

        {/* progress */}
        <div className="absolute bottom-5 left-1/2 z-30 w-[72vw] max-w-[430px] -translate-x-1/2 md:bottom-7">
          <div className="mb-3 flex items-center justify-between text-[0.48rem] tracking-[0.22em] uppercase text-[#6d594b]/38">
            <span>Natural Features</span>
            <span>Refined Finish</span>
          </div>

          <div className="relative h-px bg-[#735f50]/15">
            <div
              className="absolute inset-y-0 left-0 right-0 origin-left bg-gradient-to-r from-[#d4aa7b] via-[#b68757] to-[#8e6845] transition-transform duration-150"
              style={{
                transform: `scaleX(${progress})`,
              }}
            />

            {[0, 0.3, 0.68, 1].map((point) => (
              <span
                key={point}
                className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#b38860]/50 bg-[#f8f1e9]"
                style={{
                  left: `${point * 100}%`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .transformation-editorial,
          .transformation-side-card,
          .group {
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
