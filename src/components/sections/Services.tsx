import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pillars, servicesByPillar } from "@/content/services";
import { Eyebrow } from "@/components/ui/Pill";

/** /services index: every service, grouped by pillar. */
export function Services() {
  return (
    <div className="flex flex-col gap-20 sm:gap-24">
      {pillars.map((p) => (
        <section
          key={p.id}
          id={p.id}
          aria-labelledby={`services-${p.id}-title`}
          className="scroll-mt-[calc(var(--header-h)+1.5rem)]"
        >
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
            <div className="flex flex-col gap-4">
              <Eyebrow>{p.name}</Eyebrow>
              <h2
                id={`services-${p.id}-title`}
                className="max-w-[22ch] text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-fg"
              >
                {p.title}
              </h2>
              <p className="max-w-[60ch] text-[17px] leading-relaxed text-fg-muted">{p.body}</p>
              <p className="max-w-[60ch] font-mono text-[12.5px] leading-relaxed text-fg-2">{p.proof}</p>
            </div>

            <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 lg:grid-cols-3">
              {servicesByPillar(p.id).map((s) => (
                <li key={s.slug} className="min-w-0">
                  <Link
                    href={`/services/${s.slug}`}
                    className="theme-fade group flex h-full flex-col gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-7 shadow-[var(--shadow-card)] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-fg/25 sm:p-8"
                  >
                    <h3 className="text-[21px] font-semibold tracking-[-0.02em] text-fg">{s.name}</h3>
                    <p className="text-[15.5px] leading-relaxed text-fg-muted">{s.short}</p>
                    <span className="font-mono text-[12px] text-fg-muted">{s.timeline}</span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-[14px] font-medium text-fg">
                      How it works
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 text-accent-text transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {p.id === "create" && (
              <p className="mt-6 text-[15px] text-fg-muted">
                All Create work follows our{" "}
                <Link
                  href="/responsible-ai"
                  className="text-fg-2 underline decoration-fg/20 underline-offset-4 hover:text-fg"
                >
                  responsible AI policy
                </Link>
                : realistic AI content is labelled, and nobody&rsquo;s face or voice is used without written consent.
              </p>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
