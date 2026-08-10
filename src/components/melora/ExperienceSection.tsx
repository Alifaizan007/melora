import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PRINCIPLES = [
  {
    n: "01",
    title: "Personal Consultation",
    copy: "A look shaped around your features, outfit, occasion and personal style.",
  },
  {
    n: "02",
    title: "Skin-First Preparation",
    copy: "Thoughtful preparation designed for a refined, comfortable and luminous finish.",
  },
  {
    n: "03",
    title: "Detail-Driven Artistry",
    copy: "Every element is considered — from complexion and eyes to the final defining touch.",
  },
  {
    n: "04",
    title: "Created Around You",
    copy: "A finished look designed to feel elevated, confident and unmistakably yours.",
  },
];

export function ExperienceSection() {
  const rootRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.from(".experience-kicker", {
        y: 16,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 78%" },
      });

      gsap.from(".experience-heading > span", {
        yPercent: 110,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: root, start: "top 74%" },
      });

      gsap.from(".experience-copy", {
        y: 22,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: root, start: "top 72%" },
      });

      gsap.utils.toArray<HTMLElement>(".principle").forEach((el, i) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.9,
          delay: i * 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        });
      });
    }, root);

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const onMove = (e: MouseEvent) => {
      const rect = root.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
    };

    const tick = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;

      if (glowRef.current) {
        glowRef.current.style.transform =
          `translate3d(${cx * 34}px, ${cy * 24}px, 0)`;
      }

      raf = requestAnimationFrame(tick);
    };

    root.addEventListener("mousemove", onMove);
    root.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      ctx.revert();
      root.removeEventListener("mousemove", onMove);
      root.removeEventListener("mouseleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="experience"
      ref={rootRef}
      className="relative w-full overflow-hidden border-t border-ivory/[0.05] bg-obsidian py-24 text-ivory md:py-40"
      style={{ scrollMarginTop: "84px" }}
    >
      {/* Ambient editorial background */}
      <div className="pointer-events-none absolute inset-0">
        <div
          ref={glowRef}
          className="absolute -left-[16rem] top-[8%] h-[34rem] w-[34rem] rounded-full opacity-30 blur-3xl will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(214,180,120,0.15), transparent 66%)",
          }}
        />
        <div
          className="absolute -right-[18rem] bottom-[5%] h-[32rem] w-[32rem] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(255,247,235,0.07), transparent 68%)",
          }}
        />
        <div className="absolute inset-x-[6%] top-0 h-px bg-gradient-to-r from-transparent via-champagne/18 to-transparent" />
      </div>

      <div className="relative mx-auto grid max-w-[1400px] grid-cols-12 gap-8 px-6 md:gap-12 md:px-12">
        {/* Intro */}
        <div className="col-span-12 md:col-span-5">
          <div className="experience-kicker mb-5 flex items-center gap-3">
            <span className="text-[0.58rem] tracking-[0.34em] uppercase text-champagne/82 md:text-[0.62rem]">
              The Melora Standard
            </span>
            <span className="h-px w-12 bg-gradient-to-r from-champagne/60 to-transparent" />
          </div>

          <h2
            className="experience-heading font-serif leading-[0.92] tracking-[-0.035em]"
            style={{ fontSize: "clamp(2.45rem, 6vw, 5rem)" }}
          >
            <span className="block overflow-hidden">
              <span className="block">A quiet</span>
            </span>
            <span className="block overflow-hidden">
              <span className="block italic text-champagne">
                standard of care.
              </span>
            </span>
          </h2>

          <p
            className="experience-copy mt-6 max-w-md font-light leading-relaxed text-ivory/74 md:mt-8"
            style={{ fontSize: "clamp(0.95rem, 1.15vw, 1.05rem)" }}
          >
            Every Melora Luxe booking is guided by the same considered approach
            — refined preparation, personal attention and detail-driven artistry.
          </p>

          <div className="mt-10 rounded-[1.2rem] border border-ivory/[0.07] bg-ivory/[0.018] px-5 py-5 md:mt-12">
            <p className="text-[0.55rem] tracking-[0.28em] uppercase text-champagne/65">
              The Promise
            </p>
            <p className="mt-2 font-serif italic text-lg leading-relaxed text-ivory/86">
              Thoughtful from the first conversation to the final touch.
            </p>
          </div>
        </div>

        {/* Principles */}
        <div className="col-span-12 md:col-span-7">
          <div className="mb-6 flex items-center justify-between border-b border-ivory/10 pb-4">
            <p className="text-[0.56rem] tracking-[0.3em] uppercase text-ivory/42">
              Our Approach
            </p>
            <p className="text-[0.56rem] tracking-[0.3em] uppercase text-ivory/30">
              01 — 04
            </p>
          </div>

          <ul className="space-y-3 md:space-y-4">
            {PRINCIPLES.map((p) => (
              <li
                key={p.n}
                className="principle group relative overflow-hidden rounded-[1.2rem] border border-ivory/[0.08] bg-ivory/[0.018] px-5 py-7 transition-all duration-500 hover:-translate-y-1 hover:border-champagne/24 hover:bg-champagne/[0.03] hover:shadow-[0_24px_70px_rgba(0,0,0,0.22)] md:px-7 md:py-8"
              >
                <div className="grid grid-cols-12 gap-4 items-start">
                  <span className="col-span-2 pt-1 text-[0.6rem] tracking-[0.3em] text-champagne/72 md:col-span-1">
                    {p.n}
                  </span>

                  <div className="col-span-10 md:col-span-11">
                    <div className="flex items-start justify-between gap-4">
                      <h3
                        className="font-serif tracking-[-0.02em] text-ivory transition-colors duration-300 group-hover:text-champagne"
                        style={{ fontSize: "clamp(1.45rem, 2.35vw, 2.1rem)" }}
                      >
                        {p.title}
                      </h3>

                      <span className="mt-1 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ivory/10 text-ivory/32 transition-all duration-300 group-hover:border-champagne/28 group-hover:text-champagne md:flex">
                        ↗
                      </span>
                    </div>

                    <p
                      className="mt-3 max-w-lg font-light leading-relaxed text-ivory/64 transition-colors duration-300 group-hover:text-ivory/78"
                      style={{ fontSize: "clamp(0.94rem, 1.05vw, 1.02rem)" }}
                    >
                      {p.copy}
                    </p>

                    <div className="mt-6 h-px w-full overflow-hidden bg-ivory/[0.06]">
                      <div className="h-full w-0 bg-gradient-to-r from-champagne/70 to-transparent transition-all duration-700 group-hover:w-full" />
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute -bottom-16 -right-16 h-36 w-36 rounded-full bg-champagne/[0.05] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .principle {
            transform: none !important;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .principle,
          .experience-heading,
          .experience-copy {
            transform: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
