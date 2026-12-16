import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReelVideo } from "./ReelVideo";

/*
 * Spec-work showreel. Server component: only <ReelVideo> runs on the client.
 * Agent 1 places <Showreel /> inside <section id="creative">.
 *
 * Every piece is code-rendered motion design (Remotion, in dhruvik-creatives/),
 * for fictional brands. None of it is AI-generated imagery, so it is labelled
 * "Spec work · fictional brand" / "DHRUVIK · studio reel", not "AI-generated".
 * Videos live in /public/creative: <name>.webm, <name>.mp4, <name>-poster.webp.
 */

type Piece = {
  name: string;
  title: string;
  kind: string;
  format: string;
  label: string;
  width: number;
  height: number;
};

const REELS: Piece[] = [
  {
    name: "ambarvali-courtyards-reel",
    title: "Ambarvali Courtyards",
    kind: "Real-estate walkthrough, Pune",
    format: "15s reel · 9:16",
    label: "Spec work · fictional brand",
    width: 720,
    height: 1280,
  },
  {
    name: "molarbloom-dental-reel",
    title: "Molarbloom Dental Studio",
    kind: "Clinic awareness + booking",
    format: "15s reel · 9:16",
    label: "Spec work · fictional brand",
    width: 720,
    height: 1280,
  },
  {
    name: "ladderleaf-academy-reel",
    title: "Ladderleaf Academy",
    kind: "Coaching admissions",
    format: "15s reel · 9:16",
    label: "Spec work · fictional brand",
    width: 720,
    height: 1280,
  },
];

const WIDE: Piece[] = [
  {
    name: "dhruvik-how-we-build",
    title: "How DHRUVIK builds",
    kind: "Explainer: messy tools to one system",
    format: "26s explainer · 16:9",
    label: "DHRUVIK · studio reel",
    width: 1280,
    height: 720,
  },
  {
    name: "dhruvik-sting-16x9",
    title: "DHRUVIK logo sting",
    kind: "Brand intro / outro",
    format: "3.5s sting · 16:9",
    label: "DHRUVIK · studio reel",
    width: 1280,
    height: 720,
  },
];

function Caption({ piece }: { piece: Pick<Piece, "title" | "kind" | "format" | "label"> }) {
  return (
    <figcaption className="mt-3 flex flex-col gap-2">
      <div>
        <p className="font-medium leading-snug text-fg">{piece.title}</p>
        <p className="text-sm text-fg-muted">{piece.kind}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full border border-border bg-surface-2 px-2.5 py-1 font-mono text-[12px] leading-none tracking-tight text-fg-2">
          {piece.format}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 font-mono text-[12px] leading-none tracking-tight text-fg-muted">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-orange" />
          {piece.label}
        </span>
      </div>
    </figcaption>
  );
}

const frame =
  "theme-fade rounded-[var(--radius-card)] border border-border shadow-[var(--shadow-card)]";

export function Showreel({ className }: { className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-10", className)}>
      {/* 9:16 reels: a scrollable row on small screens, a 4-up grid from lg. */}
      <ul
        aria-label="Vertical spec reels"
        className={cn(
          "flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-3 [overscroll-behavior-x:contain]",
          "lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:pb-0",
        )}
      >
        {REELS.map((p) => (
          <li key={p.name} className="w-[64vw] max-w-[280px] shrink-0 snap-start lg:w-auto lg:max-w-none">
            <figure>
              <ReelVideo
                name={p.name}
                title={p.title}
                width={p.width}
                height={p.height}
                className={cn(frame, "aspect-[9/16]")}
              />
              <Caption piece={p} />
            </figure>
          </li>
        ))}

        {/* TODO(Jay): AI product shoot (before/after slider). Needs a local image
            model download (FLUX.2 klein 4B or Z-Image-Turbo), pending Jay's OK.
            Replace this placeholder once the images exist and are labelled
            "Spec work · AI-generated". */}
        <li className="w-[64vw] max-w-[280px] shrink-0 snap-start lg:w-auto lg:max-w-none">
          <figure>
            <div
              className={cn(
                "theme-fade flex aspect-[9/16] flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-dashed border-fg/20 bg-surface-2 p-6 text-center",
              )}
            >
              <ImageIcon aria-hidden="true" className="size-8 text-fg-muted" />
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">Coming soon</p>
              <p className="text-sm text-fg-2">Before/after product photos, made with a local image model.</p>
            </div>
            <Caption
              piece={{
                title: "AI product shoot (coming soon)",
                kind: "Product photos, before/after",
                format: "Stills · 4:5",
                label: "Spec work · placeholder",
              }}
            />
          </figure>
        </li>
      </ul>

      {/* 16:9 pieces: explainer wide, sting beside it. */}
      <div className="grid min-w-0 gap-6 md:grid-cols-3 md:gap-5">
        {WIDE.map((p, i) => (
          <figure key={p.name} className={cn("min-w-0", i === 0 && "md:col-span-2")}>
            <ReelVideo
              name={p.name}
              title={p.title}
              width={p.width}
              height={p.height}
              className={cn(frame, "aspect-video")}
            />
            <Caption piece={p} />
          </figure>
        ))}
      </div>

      {/* The section wrapper (sections/Creative.tsx) already links to the
          service page and /responsible-ai, so only the honesty note lives here. */}
      <p className="max-w-[65ch] border-t border-border pt-5 text-sm text-fg-muted">
        Code-made motion design for made-up brands. No real clients, people or results are shown.
      </p>
    </div>
  );
}
