import { Check } from "lucide-react";
import { engagements } from "@/content/site";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export function Engagements() {
  return (
    <section id="engagements" aria-labelledby="engagements-title" className="relative py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <SectionHeading
          id="engagements-title"
          eyebrow={engagements.eyebrow}
          title={engagements.title}
          lead={engagements.sub}
        />

        <ul className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-4">
          {engagements.items.map((e) => {
            const featured = "featured" in e && e.featured;
            return (
              <li
                key={e.name}
                className={cn(
                  "flex flex-col gap-5 rounded-[var(--radius-card)] p-7 sm:p-8",
                  featured
                    ? "terminal"
                    : "theme-fade border border-border bg-surface shadow-[var(--shadow-card)]",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className={cn("text-[22px] font-semibold tracking-[-0.02em]", featured ? "text-on-stage" : "text-fg")}>
                    {e.name}
                  </h3>
                  {featured && (
                    <span className="rounded-full bg-orange px-2.5 py-1 font-mono text-[11px] font-medium text-ink">
                      Best first step
                    </span>
                  )}
                </div>
                <p
                  className={cn(
                    "w-fit rounded-full border px-2.5 py-1 font-mono text-[11.5px]",
                    featured ? "border-white/15 text-on-stage-muted" : "border-border text-fg-muted",
                  )}
                >
                  {e.duration}
                </p>
                <p className={cn("text-[15.5px] leading-relaxed", featured ? "text-on-stage-muted" : "text-fg-muted")}>
                  {e.fit}
                </p>
                <ul className="flex flex-col gap-2.5">
                  {e.includes.map((inc) => (
                    <li key={inc} className={cn("flex items-start gap-2.5 text-[15px]", featured ? "text-on-stage" : "text-fg-2")}>
                      <Check aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", featured ? "text-term-green" : "text-accent-text")} />
                      {inc}
                    </li>
                  ))}
                </ul>
                <div className={cn("mt-auto border-t pt-5", featured ? "border-white/10" : "border-border")}>
                  <p className={cn("font-mono text-[12.5px]", featured ? "text-on-stage-muted" : "text-fg-muted")}>
                    {engagements.priceNote}
                  </p>
                  <ButtonLink
                    href="/audit"
                    variant={featured ? "secondary" : "primary"}
                    arrow
                    className={cn("mt-4 w-full whitespace-normal text-center", featured && "border-white/25 text-on-stage hover:border-white/60 hover:bg-white/5")}
                  >
                    Start with a free audit
                  </ButtonLink>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
