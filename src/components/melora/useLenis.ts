import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useLenis(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Native scrolling is considerably smoother on touch devices for this
    // video-heavy page. Lenis stays enabled for desktop/fine-pointer devices.
    const desktopFinePointer = window.matchMedia(
      "(min-width: 769px) and (pointer: fine)",
    ).matches;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };

    const lowPower =
      (nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) ||
      (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) ||
      nav.connection?.saveData === true;

    // Native scrolling wins on touch devices and lower-power laptops.
    if (reducedMotion || !desktopFinePointer || lowPower) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.2,
      syncTouch: false,
      autoRaf: false,
    });

    const onLenisScroll = () => ScrollTrigger.update();
    const onTick = (time: number) => lenis.raf(time * 1000);

    let resizeTimer = 0;

    const refresh = () => {
      lenis.resize();
      ScrollTrigger.refresh();
    };

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(refresh, 140);
    };

    const onVisibility = () => {
      if (document.hidden) lenis.stop();
      else lenis.start();
    };

    lenis.on("scroll", onLenisScroll);
    gsap.ticker.add(onTick);

    window.addEventListener("load", refresh);
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    const refreshTimer = window.setTimeout(refresh, 250);

    return () => {
      window.clearTimeout(refreshTimer);
      window.clearTimeout(resizeTimer);
      window.removeEventListener("load", refresh);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
    };
  }, [enabled]);
}
