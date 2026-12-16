"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Muted, looping spec video. Plays only while it is on screen, and never
 * starts by itself when the visitor prefers reduced motion (a play button
 * is shown instead). A pause control is always available.
 */
export function ReelVideo({
  name,
  title,
  width,
  height,
  className,
}: {
  /** File stem in /public/creative, e.g. "molarbloom-dental-reel". */
  name: string;
  title: string;
  width: number;
  height: number;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;

    const sync = () => {
      if (inView && !motion.matches && !userPaused.current) {
        video.play().catch(() => {
          /* Autoplay refused (e.g. data saver): the play button stays visible. */
        });
      } else if (!inView || motion.matches) {
        video.pause();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.5;
        sync();
      },
      { threshold: [0, 0.5] },
    );
    io.observe(video);
    motion.addEventListener("change", sync);

    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    return () => {
      io.disconnect();
      motion.removeEventListener("change", sync);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  return (
    <div className={cn("relative overflow-hidden bg-surface-2", className)}>
      <video
        ref={videoRef}
        className="block h-auto w-full"
        width={width}
        height={height}
        poster={`/creative/${name}-poster.webp`}
        muted
        playsInline
        loop
        preload="none"
        // Native lazy media loading where supported (defers the poster too);
        // other browsers fall back to preload="none".
        {...({ loading: "lazy" } as Record<string, string>)}
        aria-label={`${title} (silent video)`}
      >
        <source src={`/creative/${name}.webm`} type="video/webm" />
        <source src={`/creative/${name}.mp4`} type="video/mp4" />
      </video>

      {/* Big play button while paused; a small pause button while playing. */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        className={cn(
          "absolute inline-flex items-center justify-center rounded-full bg-ink/80 text-white backdrop-blur-sm",
          "transition-[opacity,transform] duration-300 hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange",
          playing
            ? "bottom-3 right-3 size-10 opacity-80 hover:opacity-100 focus-visible:opacity-100"
            : "left-1/2 top-1/2 size-14 -translate-x-1/2 -translate-y-1/2",
        )}
      >
        {playing ? (
          <Pause aria-hidden="true" className="size-4" fill="currentColor" />
        ) : (
          <Play aria-hidden="true" className="ml-0.5 size-6" fill="currentColor" />
        )}
      </button>
    </div>
  );
}
