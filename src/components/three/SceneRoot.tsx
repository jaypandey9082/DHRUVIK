"use client";

/**
 * <SceneRoot />: the single fixed 3D layer behind the page.
 *
 * 1. Renders a static poster immediately (the hero state, transparent background).
 * 2. After `load` + idle, and only on capable devices, lazy-loads the WebGL canvas (no SSR).
 * 3. Cross-fades poster -> canvas after the first frames (story.canvasReady).
 * Fallback (poster only, no canvas): prefers-reduced-motion, Save-Data, deviceMemory < 4,
 * hardwareConcurrency < 4, or no WebGL2. Force with ?3d=1 / ?3d=0 for testing.
 */
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { setQuality, story, subscribe } from "@/lib/story";
import { useStoryDriver } from "./useStoryDriver";
import styles from "./scene.module.css";

const Experience = dynamic(() => import("./Experience"), { ssr: false });

type NavigatorExtras = Navigator & {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
};

function forced(): boolean | null {
  const v = new URLSearchParams(window.location.search).get("3d");
  return v === "1" ? true : v === "0" ? false : null;
}

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Decide whether this device gets the WebGL scene. */
export function canRun3D(): boolean {
  const f = forced();
  if (f !== null) return f && hasWebGL2();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as NavigatorExtras;
  if (nav.connection?.saveData) return false;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 4) return false; // 4 GB phones still get the lite scene
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency < 4) return false;
  return hasWebGL2();
}

export function isMobileViewport(): boolean {
  return window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
}

export function SceneRoot() {
  const [enabled, setEnabled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [posterOn, setPosterOn] = useState(false);
  const posterRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useStoryDriver();

  // The poster joins after the page has loaded (it is decoration, not content).
  useEffect(() => {
    const show = () => setPosterOn(true);
    if (document.readyState === "complete") show();
    else window.addEventListener("load", show, { once: true });
    return () => window.removeEventListener("load", show);
  }, []);

  // Lazy-start the canvas on capable devices only. The poster carries the hero until then.
  // Phones/touch: start on the first real interaction (scroll, touch, key), so the 3D setup
  // never competes with the first paint and first tap. Desktop: first interaction, or after
  // the page has been idle for a moment.
  useEffect(() => {
    let cancelled = false;
    let started = false;
    let idleId = 0;
    let timeoutId = 0;
    const events = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"] as const;
    const start = () => {
      if (cancelled || started) return;
      started = true;
      events.forEach((e) => window.removeEventListener(e, onInteract));
      if (!canRun3D()) return;
      const m = isMobileViewport();
      setQuality(m ? "low" : "high");
      setMobile(m);
      setEnabled(true);
    };
    const startWhenIdle = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(start, { timeout: 1500 });
      } else {
        timeoutId = globalThis.setTimeout(start, 200) as unknown as number;
      }
    };
    function onInteract() {
      startWhenIdle();
    }
    const arm = () => {
      events.forEach((e) => window.addEventListener(e, onInteract, { passive: true, once: true }));
      if (!isMobileViewport()) timeoutId = globalThis.setTimeout(startWhenIdle, 2500) as unknown as number;
    };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", arm);
      events.forEach((e) => window.removeEventListener(e, onInteract));
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      globalThis.clearTimeout(timeoutId);
    };
  }, []);

  // Poster only in the hero until the canvas is ready; canvas fades with story presence.
  // Portrait configurator (e.g. the #problems picker on phones): the network sits under the
  // picker cards, so it is dimmed to keep the cards readable.
  useEffect(() => {
    const portrait = window.matchMedia("(max-aspect-ratio: 21/20)");
    const apply = () => {
      const ready = story.canvasReady;
      const hero = story.beat === "hero" && story.inStory && !story.configuratorActive;
      if (posterRef.current) posterRef.current.style.opacity = !ready && hero ? "1" : "0";
      if (canvasRef.current) {
        const dim = story.configuratorActive && portrait.matches ? "0.5" : "1";
        canvasRef.current.style.opacity = ready && story.inStory ? dim : "0";
      }
    };
    apply();
    return subscribe((e) => {
      if (e === "beat" || e === "canvasReady") apply();
    });
  }, [posterOn]);

  return (
    <div aria-hidden="true" className={styles.root}>
      {/* Decorative, pre-optimised webp with alpha (art-directed via <picture>). Added after the
          first paint so the headline, not this image, is what the page waits on. */}
      {posterOn && (
        <picture>
          <source media="(max-width: 767px)" srcSet="/poster/hero-poster-mobile.webp" />
          <img
            ref={posterRef}
            src="/poster/hero-poster.webp"
            alt=""
            className={`${styles.poster} ${styles.posterIn}`}
            decoding="async"
            draggable={false}
          />
        </picture>
      )}
      <div ref={canvasRef} className={styles.canvas}>
        {enabled && <Experience mobile={mobile} />}
      </div>
    </div>
  );
}
