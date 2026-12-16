"use client";

import { useEffect } from "react";

const STAGE_BEATS = ["capture", "flow", "dive", "operate"];

/**
 * Flips the page from cream to charcoal while any stage beat
 * (capture..operate) crosses the middle of the viewport, by toggling
 * `.is-stage` on <html>. Semantic colour tokens in globals.css follow it.
 * Also mirrors the active beat to <html data-active-beat>.
 */
export function StageTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const sections = STAGE_BEATS.map((b) =>
      document.querySelector<HTMLElement>(`[data-beat="${b}"]`),
    ).filter((el): el is HTMLElement => !!el);
    if (!sections.length) return;

    const active = new Set<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) active.add(entry.target);
          else active.delete(entry.target);
        }
        root.classList.toggle("is-stage", active.size > 0);
        const current = [...active].at(-1) as HTMLElement | undefined;
        if (current?.dataset.beat) root.dataset.activeBeat = current.dataset.beat;
        else delete root.dataset.activeBeat;
      },
      // A thin band across the middle of the viewport.
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 },
    );

    sections.forEach((s) => observer.observe(s));

    return () => {
      observer.disconnect();
      root.classList.remove("is-stage");
      delete root.dataset.activeBeat;
    };
  }, []);

  return null;
}
