"use client";

import { useEffect } from "react";

/**
 * Lenis smooth scroll, synced with the GSAP ticker and ScrollTrigger.
 * Only for fine pointers (mouse/trackpad) and only when motion is allowed.
 * Lenis and GSAP are loaded lazily so touch devices never download Lenis.
 */
export function SmoothScroll() {
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const [{ default: Lenis }, { default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({
        lerp: 0.1,
        anchors: { offset: -80 },
        autoRaf: false,
      });
      (window as Window & { __lenis?: unknown }).__lenis = lenis;

      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const onReduce = () => {
        if (reduce.matches) lenis.destroy();
      };
      reduce.addEventListener("change", onReduce);

      cleanup = () => {
        reduce.removeEventListener("change", onReduce);
        gsap.ticker.remove(tick);
        lenis.destroy();
        delete (window as Window & { __lenis?: unknown }).__lenis;
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
