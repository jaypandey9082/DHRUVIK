"use client";

import { useEffect, useRef } from "react";

type Tag = "h1" | "h2" | "h3" | "p";

/**
 * Masked line reveal for headings (GSAP SplitText, mask: "lines").
 * Under prefers-reduced-motion the text renders as-is with no split.
 * `immediate` plays on mount (hero); otherwise it plays when scrolled into view.
 */
export function RevealText({
  as: Tag = "h2",
  children,
  className,
  id,
  delay = 0,
  immediate = false,
}: {
  as?: Tag;
  children: React.ReactNode;
  className?: string;
  id?: string;
  delay?: number;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Motion off: render the text as-is.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.setAttribute("data-revealed", "");
      return;
    }
    // GSAP loads after the first paint (dynamic import), so it stays off the critical path.
    // The CSS failsafe in globals.css shows the text if this never runs.
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText")]).then(
      ([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger, SplitText);
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          linesClass: "reveal-line",
          onSplit(self) {
            el.setAttribute("data-revealed", "");
            return gsap.from(self.lines, {
              yPercent: 115,
              duration: 1,
              ease: "expo.out",
              stagger: 0.09,
              delay,
              scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
            });
          },
        });
        cleanup = () => split.revert();
      },
    );
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [delay, immediate]);

  return (
    <Tag ref={ref} id={id} className={className} data-reveal="">
      {children}
    </Tag>
  );
}
