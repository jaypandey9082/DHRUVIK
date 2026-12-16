"use client";

/**
 * <HeroFragments />: cheap DOM fragments of "business chaos" drifting behind the hero headline.
 * No three.js. Renders instantly (also the preloader), drifts with CSS transforms only, is static
 * under reduced motion, and fades out once the WebGL scene is ready (story.canvasReady).
 * Place it in an absolutely positioned, aria-hidden wrapper behind the hero copy.
 */
import { useEffect, useRef } from "react";
import { story, subscribe } from "@/lib/story";
import styles from "./heroFragments.module.css";

export function HeroFragments() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = () => {
      if (ref.current) ref.current.dataset.ready = story.canvasReady ? "1" : "0";
    };
    apply();
    return subscribe((e) => {
      if (e === "canvasReady") apply();
    });
  }, []);

  return (
    <div ref={ref} className={styles.root} aria-hidden="true" data-ready="0">
      {/* chat bubble */}
      <div className={`${styles.frag} ${styles.chat}`}>
        <span className={styles.chatText}>Is this still available?</span>
        <span className={styles.meta}>11:42 ✓✓</span>
      </div>

      {/* unread emails chip */}
      <div className={`${styles.frag} ${styles.mail}`}>
        <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
          <path
            d="M2 3.5h12c.6 0 1 .4 1 1v7c0 .6-.4 1-1 1H2c-.6 0-1-.4-1-1v-7c0-.6.4-1 1-1Zm.4 1.5v.2L8 8.8l5.6-3.6V5L8 8.6 2.4 5Z"
            fill="currentColor"
          />
        </svg>
        <span>247 unread emails</span>
      </div>

      {/* spreadsheet snippet */}
      <div className={`${styles.frag} ${styles.sheet} ${styles.hideSm}`}>
        <div className={styles.grid}>
          <span className={styles.head} />
          <span className={styles.head}>A</span>
          <span className={styles.head}>B</span>
          <span className={styles.head}>C</span>
          <span className={styles.head}>12</span>
          <span>Order</span>
          <span>₹12,400</span>
          <span>pending</span>
          <span className={styles.head}>13</span>
          <span>Order</span>
          <span>₹8,150</span>
          <span className={styles.err}>#REF!</span>
          <span className={styles.head}>14</span>
          <span>Order</span>
          <span>—</span>
          <span>??</span>
        </div>
      </div>

      {/* invoice card */}
      <div className={`${styles.frag} ${styles.invoice} ${styles.hideSm}`}>
        <div className={styles.invTop}>
          <span>INV-0042</span>
          <span className={styles.unpaid}>Unpaid</span>
        </div>
        <span className={styles.line} />
        <span className={`${styles.line} ${styles.short}`} />
        <div className={styles.invAmt}>₹24,000 · due 9 days ago</div>
      </div>

      {/* video file (the ad that is never quite final) */}
      <div className={`${styles.frag} ${styles.video}`}>
        <span className={styles.thumb}>
          <svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true">
            <path d="M3 2.2v5.6L7.8 5 3 2.2Z" fill="currentColor" />
          </svg>
        </span>
        <span className={styles.file}>
          <span>ad_v3_final_FINAL.mp4</span>
          <span className={styles.meta}>00:15 · 1.2 GB · v7</span>
        </span>
      </div>

      {/* app notification */}
      <div className={`${styles.frag} ${styles.app} ${styles.hideMd}`}>
        <span className={styles.appIcon} />
        <span>App crashed again</span>
        <span className={styles.sep}>3rd time today</span>
      </div>
    </div>
  );
}
