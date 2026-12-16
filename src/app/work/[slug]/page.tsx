import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { getCase, work } from "@/content/work";
import { getService } from "@/content/services";
import { site } from "@/content/site";
import { jsonLdString } from "@/lib/utils";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { CaseCard, CaseTags } from "@/components/sections/CaseTeaser";
import { CtaBand } from "@/components/sections/CtaBand";
import { TerminalCard } from "@/components/ui/TerminalCard";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return work.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) return {};
  return pageMetadata({ title: c.title, description: c.summary, path: `/work/${c.slug}` });
}

export default async function CasePage({ params }: Props) {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) notFound();

  const others = work.filter((w) => w.slug !== c.slug).slice(0, 2);
  const serviceLinks = c.services.map((s) => getService(s)).filter((s) => s !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: c.title,
    description: c.summary,
    url: `${site.url}/work/${c.slug}`,
    author: { "@type": "Organization", name: site.name, url: site.url },
    about: c.stack,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <PageHero eyebrow={`Case study · ${c.sector} · ${c.year}`} title={c.title} lead={c.summary}>
        <CaseTags c={c} />
        <Link
          href="/work"
          className="inline-flex items-center gap-1.5 font-mono text-[13px] text-fg-muted hover:text-fg"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" /> All work
        </Link>
      </PageHero>

      <section aria-label="Case study details" className="pb-8">
        <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-14">
            <Block title="Problem">
              {c.problem.map((p) => (
                <p key={p} className="text-[17px] leading-relaxed text-fg-2">
                  {p}
                </p>
              ))}
            </Block>

            <Block title="What we built">
              <ul className="flex flex-col gap-3">
                {c.built.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-[17px] leading-relaxed text-fg-2">
                    <Check aria-hidden="true" className="mt-1.5 size-4 shrink-0 text-accent-text" />
                    {b}
                  </li>
                ))}
              </ul>
              {c.ops && <p className="text-[15.5px] leading-relaxed text-fg-muted">{c.ops}</p>}
            </Block>

            <Block title="Result">
              {c.metric && (
                <p className="text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-none tracking-[-0.04em] text-fg">
                  <span className="marker">{c.metric.value}</span>{" "}
                  <span className="text-[17px] font-normal tracking-normal text-fg-muted">{c.metric.label}</span>
                </p>
              )}
              <ul className="flex flex-col gap-3">
                {c.result.map((r) => (
                  <li key={r} className="flex items-start gap-3 text-[17px] leading-relaxed text-fg-2">
                    <span aria-hidden="true" className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-orange" />
                    {r}
                  </li>
                ))}
              </ul>
            </Block>
          </div>

          <aside aria-label="Project facts" className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
            <TerminalCard title={`${c.slug}.json`}>
              <dl className="flex flex-col gap-3">
                <Fact k="client" v={c.client} />
                <Fact k="role" v={c.role} />
                <Fact k="status" v={c.status} />
                <div>
                  <dt className="text-on-stage-muted">stack</dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.stack.map((t) => (
                      <span key={t} className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[12px] text-on-stage">
                        {t}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
            </TerminalCard>
            {serviceLinks.length > 0 && (
              <div className="mt-6">
                <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">Related services</p>
                <ul className="mt-3 flex flex-col gap-2">
                  {serviceLinks.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="text-[15px] text-fg-2 underline decoration-fg/20 underline-offset-4 hover:text-fg">
                        {s.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </section>

      <section aria-labelledby="more-work" className="py-20">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <h2 id="more-work" className="text-[28px] font-semibold tracking-[-0.03em] text-fg">
            More work
          </h2>
          <ul className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            {others.map((o) => (
              <li key={o.slug}>
                <CaseCard slug={o.slug} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 border-t border-border pt-8">
      <h2 className="font-mono text-[13px] uppercase tracking-[0.14em] text-accent-label">{title}</h2>
      {children}
    </div>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-on-stage-muted">{k}</dt>
      <dd className="mt-0.5 text-on-stage">{v}</dd>
    </div>
  );
}
