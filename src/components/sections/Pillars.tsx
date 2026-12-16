import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { pillars, servicesByPillar } from "@/content/services";
import { pillarsSection } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * Home page: three pillar cards (Automate / Build / Create), each with its
 * services, one proof line and links. Anchors: #automate, #build, #create.
 * The section keeps id="services" so older /#services links still land here.
 */
export function Pillars() {
  return (
    <section id="services" aria-labelledby="pillars-title" className="relative py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <SectionHeading
          id="pillars-title"
          eyebrow={pillarsSection.eyebrow}
          title={
            <>
              {pillarsSection.titleLead}{" "}
              <span className="accent-serif text-accent-text">{pillarsSection.titleAccent}</span>
            </>
          }
          lead={pillarsSection.lead}
        />

        <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
          {pillars.map((p, i) => {
            const list = servicesByPillar(p.id);
            return (
              <article
                key={p.id}
                id={p.id}
                aria-labelledby={`pillar-${p.id}-title`}
                className="theme-fade flex min-w-0 scroll-mt-[calc(var(--header-h)+1.5rem)] flex-col gap-5 rounded-[var(--radius-card)] border border-border bg-surface p-7 shadow-[var(--shadow-card)] sm:p-8"
              >
                <p className="flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">
                  <span className="text-accent-label">0{i + 1}</span>
                  <span aria-hidden="true" className="h-px w-6 bg-border" />
                  {p.name}
                </p>
                <h3
                  id={`pillar-${p.id}-title`}
                  className="text-[clamp(1.5rem,2.4vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-fg"
                >
                  {p.title}
                </h3>
                <p className="text-[15.5px] leading-relaxed text-fg-muted">{p.body}</p>

                <ul className="flex flex-col border-t border-border">
                  {list.map((s) => (
                    <li key={s.slug} className="border-b border-border">
                      <Link
                        href={`/services/${s.slug}`}
                        className="group flex items-center justify-between gap-3 py-3 text-[15.5px] font-medium text-fg"
                      >
                        <span className="min-w-0">{s.name}</span>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-accent-text transition-transform group-hover:translate-x-1"
                        />
                      </Link>
                    </li>
                  ))}
                  {p.id === "create" && (
                    <li className="border-b border-border">
                      <Link
                        href="/responsible-ai"
                        className="group flex items-center justify-between gap-3 py-3 text-[14.5px] text-fg-2"
                      >
                        <span className="min-w-0">Responsible AI policy</span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-fg-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                      </Link>
                    </li>
                  )}
                </ul>

                <p className="mt-auto rounded-xl bg-surface-2 p-4 text-[14px] leading-snug text-fg-2">
                  <span className="font-mono text-[11.5px] uppercase tracking-[0.12em] text-fg-muted">Proof · </span>
                  {p.proof}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
