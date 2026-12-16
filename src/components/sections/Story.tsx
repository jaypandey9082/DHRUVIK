import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { diveCaseSlugs, story, type StoryBeat } from "@/content/site";
import { getCase } from "@/content/work";
import { RevealText } from "@/components/ui/RevealText";

/**
 * The dark "stage": beats capture (Connect) → flow (Automate) → dive → operate (Run).
 * The tabbed "AI in action" demos (FlowDemo) follow it on the home page.
 * Sections are transparent so the fixed 3D layer shows through; the text
 * panel sits left on desktop and at the bottom on mobile. Panels use fixed
 * on-stage colours so they read correctly before and after the page flip.
 */
export function Story() {
  return (
    <div id="how-it-works" aria-label="How a DHRUVIK system works">
      {story.map((beat) => (
        <StorySection key={beat.beat} beat={beat} />
      ))}
    </div>
  );
}

function StorySection({ beat }: { beat: StoryBeat }) {
  const titleId = `beat-${beat.beat}-title`;
  return (
    <section
      data-beat={beat.beat}
      data-scene-align="right"
      aria-labelledby={titleId}
      className="relative flex min-h-[110vh] items-end py-24 md:items-center"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="flex w-full max-w-[500px] flex-col gap-4">
          <div className="stage-panel rounded-[var(--radius-card)] p-6 text-on-stage sm:p-8">
            <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.14em] text-on-stage-muted">
              <span className="text-orange">{beat.index}</span>
              <span aria-hidden="true" className="h-px w-6 bg-white/20" />
              {beat.label}
            </p>
            <RevealText
              as="h2"
              id={titleId}
              className="mt-4 text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-on-stage"
            >
              {beat.title}
            </RevealText>
            <p className="mt-4 text-[16px] leading-relaxed text-on-stage-muted">{beat.body}</p>

            {beat.points && (
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {beat.points.map((p) => (
                  <li key={p} className="flex items-start gap-2 font-mono text-[12.5px] leading-snug text-on-stage">
                    <Check aria-hidden="true" className="mt-px size-3.5 shrink-0 text-term-green" />
                    {p}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {beat.beat === "dive" && <DiveCases />}
        </div>
      </div>
    </section>
  );
}

function DiveCases() {
  const cases = diveCaseSlugs.map((s) => getCase(s)).filter((c) => c !== undefined);
  return (
    <ul className="flex flex-col gap-3">
      {cases.map((c) => (
        <li key={c.slug}>
          <Link
            href={`/work/${c.slug}`}
            className="stage-panel group flex flex-col gap-2 rounded-[14px] p-5 text-on-stage transition-colors hover:border-orange/50"
          >
            <span className="flex items-start justify-between gap-4">
              <span className="text-[17px] font-semibold leading-snug tracking-[-0.01em]">{c.title}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-on-stage-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-orange"
              />
            </span>
            <span className="text-[14.5px] leading-relaxed text-on-stage-muted">{c.summary}</span>
            <span className="mt-1 font-mono text-[12px] text-on-stage-muted">
              {c.stack.slice(0, 4).join(" · ")}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
