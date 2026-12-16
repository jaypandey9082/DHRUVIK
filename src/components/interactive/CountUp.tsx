"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./useReducedMotion";

/**
 * Animates a number from its last shown value to `value` by writing
 * textContent directly (no re-render per frame). Visual only: pair it with an
 * aria-live summary elsewhere. Instant under reduced motion.
 */
export function CountUp({
  value,
  format,
  duration = 700,
  className,
}: {
  value: number;
  format: (n: number) => string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const [initial] = useState(() => format(value));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = shown.current;
    if (prefersReducedMotion() || from === value) {
      shown.current = value;
      el.textContent = format(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = from + (value - from) * eased;
      shown.current = v;
      el.textContent = format(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, format, duration]);

  return (
    <span ref={ref} aria-hidden="true" className={className}>
      {initial}
    </span>
  );
}
