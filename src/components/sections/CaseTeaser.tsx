import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { work, type CaseStudy } from "@/content/work";
import { getPillar } from "@/content/services";
import { caseTeaser } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

export function CaseTeaser({ limit = 4 }: { limit?: number }) {
  const items = work.slice(0, limit);
  return (
    <section aria-labelledby="work-title" className="relative py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            id="work-title"
            eyebrow={caseTeaser.eyebrow}
            title={caseTeaser.title}
            lead={caseTeaser.lead}
          />
          <ButtonLink href="/work" variant="secondary" arrow className="shrink-0 self-start md:self-end">
            All case studies
          </ButtonLink>
        </div>

        <ul className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          {items.map((c) => (
            <li key={c.slug}>
              <CaseCard slug={c.slug} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CaseCard({ slug }: { slug: string }) {
  const c = work.find((w) => w.slug === slug);
  if (!c) return null;
  return (
    <Link
      href={`/work/${c.slug}`}
      className="theme-fade group flex h-full flex-col gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-7 shadow-[var(--shadow-card)] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-fg/25 sm:p-8"
    >
      <span className="flex items-center justify-between gap-4 font-mono text-[12px] text-fg-muted">
        <span>{c.sector}</span>
        <span>{c.year}</span>
      </span>
      <CaseTags c={c} />
      <h3 className="flex items-start justify-between gap-4 text-[21px] font-semibold leading-snug tracking-[-0.02em] text-fg">
        {c.title}
        <ArrowUpRight
          aria-hidden="true"
          className="mt-1 size-5 shrink-0 text-fg-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text"
        />
      </h3>
      <p className="text-[15.5px] leading-relaxed text-fg-muted">{c.summary}</p>
      {c.metric && (
        <p className="text-[15px] text-fg">
          <span className="marker font-semibold">{c.metric.value}</span> {c.metric.label}
        </p>
      )}
      <ul className="mt-auto flex flex-wrap gap-1.5 pt-2" aria-label="Stack">
        {c.stack.map((t) => (
          <li
            key={t}
            className="rounded-full border border-border bg-surface-2 px-2.5 py-1 font-mono text-[11.5px] text-fg-2"
          >
            {t}
          </li>
        ))}
      </ul>
    </Link>
  );
}

/** Small pillar + business-function tags for a case study. */
export function CaseTags({ c, className }: { c: CaseStudy; className?: string }) {
  return (
    <ul aria-label="Pillar and business functions" className={`flex flex-wrap gap-1.5 ${className ?? ""}`}>
      <li className="rounded-full bg-fg px-2.5 py-1 font-mono text-[11px] font-medium text-bg">
        {getPillar(c.pillar).name}
      </li>
      {c.functions.map((f) => (
        <li
          key={f}
          className="rounded-full border border-accent-text/30 px-2.5 py-1 font-mono text-[11px] text-accent-label"
        >
          {f}
        </li>
      ))}
    </ul>
  );
}
