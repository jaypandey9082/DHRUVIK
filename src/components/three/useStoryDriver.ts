"use client";

/**
 * Writes scroll + pointer state into `story` (no React state). Mounted once by <SceneRoot />.
 *
 * Section hooks (all optional, on the `[data-beat]` element):
 *   data-beat="hero|capture|flow|dive|operate|close"   required
 *   data-scene-align="left|center|right"               where the 3D content sits (landscape)
 *   data-tone="light|dark"                              force the tone (else follows html.is-stage)
 *   data-dive-nodes="invoice,ai-agent,dashboard"        nodes framed during the dive beat
 * Configurator mode: any `[data-scene="configurator"]` section (the home page's `#problems` picker,
 * or `#build-your-system` on a service page). While one is in view the scene shows the finished
 * network (operate state) in a compact framing, whatever beat came before it. Optional
 * `data-scene-align="left|center|right"` on that section picks the side (default right).
 */
import { useEffect } from "react";
import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { BEATS, NODE_IDS, emit, story, type Align, type Beat, type NodeId, type Tone } from "@/lib/story";
import { DEFAULT_ALIGN } from "./scene/config";

const CONFIG_SELECTOR = '[data-scene="configurator"]';
const ALIGNS: readonly Align[] = ["left", "center", "right"];

let toneOverride: Tone | null = null;

function updateTone() {
  const stage = document.documentElement.classList.contains("is-stage");
  const tone: Tone = toneOverride ?? (stage ? "dark" : "light");
  if (tone !== story.tone) {
    story.tone = tone;
    emit("tone");
  }
}

function activate(el: HTMLElement, beat: Beat) {
  const changed = story.beat !== beat;
  story.beat = beat;
  const align = el.dataset.sceneAlign as Align | undefined;
  story.align = align && ALIGNS.includes(align) ? align : DEFAULT_ALIGN[beat];
  const tone = el.dataset.tone;
  toneOverride = tone === "light" || tone === "dark" ? tone : null;
  if (beat === "dive" && el.dataset.diveNodes) {
    const ids = el.dataset.diveNodes
      .split(",")
      .map((s) => s.trim())
      .filter((s): s is NodeId => (NODE_IDS as readonly string[]).includes(s));
    if (ids.length) story.diveNodes = ids;
  }
  updateTone();
  if (changed) emit("beat");
}

export function useStoryDriver() {
  // ---------------------------------------------------------------- scroll
  useEffect(() => {
    // GSAP is loaded after the first paint so it stays off the critical path.
    let disposed = false;
    let teardown: (() => void) | undefined;
    void Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([g, st]) => {
      if (disposed) return;
      teardown = setupScroll(g.gsap, st.ScrollTrigger);
    });
    return () => {
      disposed = true;
      teardown?.();
    };
  }, []);

  // ---------------------------------------------------------------- pointer
  usePointer();
}

function setupScroll(gsap: typeof Gsap, ScrollTrigger: typeof ScrollTriggerType): () => void {
  {
    gsap.registerPlugin(ScrollTrigger);
    let ctx: gsap.Context | null = null;
    let signature = "";
    const active = new Set<Element>();
    const confActive = new Set<Element>();
    const setActive = (el: Element, on: boolean) => {
      if (on) active.add(el);
      else active.delete(el);
      const inStory = active.size > 0;
      if (inStory !== story.inStory) {
        story.inStory = inStory;
        emit("beat");
      }
    };

    const build = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-beat]"));
      const conf = Array.from(document.querySelectorAll<HTMLElement>(CONFIG_SELECTOR));
      const sig = els.map((e) => e.dataset.beat).join(",") + "|" + conf.length;
      if (sig === signature) return false;
      signature = sig;
      ctx?.revert();
      active.clear();
      confActive.clear();
      story.configuratorActive = false;
      // the new triggers re-report whatever is in view on refresh; until then the scene rests
      // (at the very top the hero stays on, since its trigger reports progress 0 as inactive)
      if (story.inStory && window.scrollY > 4) {
        story.inStory = false;
        emit("beat");
      }
      const vh = window.innerHeight;
      const top = (e: HTMLElement) => e.getBoundingClientRect().top + window.scrollY;
      ctx = gsap.context(() => {
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => {
            story.progress = self.progress;
          },
        });
        els.forEach((el, i) => {
          const beat = el.dataset.beat as Beat;
          const idx = BEATS.indexOf(beat);
          if (idx < 0) return;
          // Bridge a short gap (e.g. a proof strip) to the next beat so morphs stay continuous;
          // across a long gap the scene rests (fades out) until the next beat.
          const next = els[i + 1];
          const bridge =
            next &&
            BEATS.indexOf(next.dataset.beat as Beat) === idx + 1 &&
            top(next) - (top(el) + el.offsetHeight) < vh * 1.2;
          ScrollTrigger.create({
            trigger: el,
            start: idx === 0 ? "top top" : "top 55%",
            endTrigger: bridge ? next : el,
            end: bridge ? "top 55%" : "bottom 55%",
            onToggle: (self) => {
              // ScrollTrigger reports progress 0 as inactive; the hero must stay active at the very top.
              const on = self.isActive || (idx === 0 && self.scroll() <= self.start + 1);
              setActive(el, on);
              if (!on) return;
              activate(el, beat);
              story.beatProgress = self.progress;
              story.t = idx + self.progress;
            },
            onUpdate: (self) => {
              if (story.beat !== beat) return;
              story.beatProgress = self.progress;
              story.t = idx + self.progress;
              if (beat === "dive") {
                const n = story.diveNodes.length;
                story.diveIndex = Math.min(n - 1, Math.floor(self.progress * n));
              }
            },
          });
        });
        conf.forEach((el) => {
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 40%",
            onToggle: (self) => {
              if (self.isActive) {
                confActive.add(el);
                const align = el.dataset.sceneAlign as Align | undefined;
                story.align = align && ALIGNS.includes(align) ? align : "right";
              } else confActive.delete(el);
              story.configuratorActive = confActive.size > 0;
              setActive(el, self.isActive);
              emit("beat");
            },
          });
        });
      });
      return true;
    };

    build();
    ScrollTrigger.refresh();
    // Loaded mid-page outside any beat (e.g. a deep link to #faq): start at rest.
    if (active.size === 0 && story.inStory && window.scrollY > 4) {
      story.inStory = false;
      emit("beat");
    }

    // Re-measure when the page height changes (fonts, images, lazy sections) and pick up new sections.
    let timer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        build();
        ScrollTrigger.refresh();
      }, 250);
    });
    ro.observe(document.body);

    // Tone follows the page flip (StageTheme toggles html.is-stage).
    const mo = new MutationObserver(updateTone);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    updateTone();

    return () => {
      window.clearTimeout(timer);
      ro.disconnect();
      mo.disconnect();
      ctx?.revert();
    };
  }
}

function usePointer() {
  useEffect(() => {
    const p = story.pointer;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let idle = 0;

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      const dt = Math.max(8, now - lastT);
      const v = Math.hypot(x - lastX, y - lastY) / (dt / 1000); // NDC units per second
      p.x = x;
      p.y = y;
      p.speed = Math.min(1, v / 3);
      p.time = now;
      p.active = true;
      lastX = x;
      lastY = y;
      lastT = now;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => (p.active = false), 2500);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return; // tap ripple is for touch / pen
      story.tap.x = (e.clientX / window.innerWidth) * 2 - 1;
      story.tap.y = -(e.clientY / window.innerHeight) * 2 + 1;
      story.tap.time = performance.now();
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) p.active = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("mouseout", onLeave, { passive: true });
    return () => {
      window.clearTimeout(idle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("mouseout", onLeave);
    };
  }, []);
}
