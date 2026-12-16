import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Plus } from "lucide-react";
import { getPillar, getService, services } from "@/content/services";
import { auditName, site } from "@/content/site";
import { jsonLdString, whatsappUrl } from "@/lib/utils";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { CaseCard } from "@/components/sections/CaseTeaser";
import { CtaBand } from "@/components/sections/CtaBand";
import { Configurator } from "@/components/sections/Configurator";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return pageMetadata({ title: s.name, description: s.metaDescription, path: `/services/${s.slug}` });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();

  const pillar = getPillar(s.pillar);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: s.name,
      serviceType: pillar.name,
      description: s.metaDescription,
      url: `${site.url}/services/${s.slug}`,
      provider: { "@id": `${site.url}/#organization` },
      areaServed: "Worldwide",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: s.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
  const samePillar = services.filter((o) => o.slug !== s.slug && o.pillar === s.pillar);
  const otherPillars = services.filter((o) => o.pillar !== s.pillar);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <PageHero eyebrow={`${pillar.name} · ${s.name}`} title={s.headline} lead={s.intro}>
        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink href="/audit" size="lg" arrow>
            {auditName}
          </ButtonLink>
          <ButtonLink
            href={whatsappUrl(site.contact.whatsappNumber, `Hi DHRUVIK, I'm interested in ${s.name.toLowerCase()}.`)}
            variant="secondary"
            size="lg"
          >
            WhatsApp us
          </ButtonLink>
        </div>
      </PageHero>

      <section aria-labelledby="signs-title" className="py-16">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h2 id="signs-title" className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg">
            The problem we fix
          </h2>
          <ul className="theme-fade divide-y divide-border border-y border-border">
            {s.signs.map((sign) => (
              <li key={sign} className="flex items-start gap-4 py-4 text-[17px] leading-relaxed text-fg-2">
                <span aria-hidden="true" className="mt-[0.65em] size-1.5 shrink-0 rounded-full bg-orange" />
                {sign}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="build-title" className="py-16">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <h2 id="build-title" className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg">
            What we build
          </h2>
          <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            {s.build.map((b, i) => (
              <Card key={b.title} as="li" className="flex flex-col gap-3">
                <span className="font-mono text-[12px] text-accent-label">0{i + 1}</span>
                <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-fg">{b.title}</h3>
                <p className="text-[15.5px] leading-relaxed text-fg-muted">{b.body}</p>
              </Card>
            ))}
          </ul>

          <div className="mt-16 grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <h2 id="deliverables-title" className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg">
              What you get
            </h2>
            <ul aria-labelledby="deliverables-title" className="theme-fade divide-y divide-border border-y border-border">
              {s.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-3 py-4 text-[17px] leading-relaxed text-fg-2">
                  <Check aria-hidden="true" className="mt-1.5 size-4 shrink-0 text-accent-text" />
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 grid gap-6 rounded-[var(--radius-card)] border border-border bg-surface-2 p-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-8">
            <div>
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">Tools we use</p>
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Tools">
                {s.stack.map((t) => (
                  <li key={t}>
                    <Pill variant="mono">{t}</Pill>
                  </li>
                ))}
              </ul>
            </div>
            <div className="sm:text-right">
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">Typical timeline</p>
              <p className="mt-2 text-[17px] font-medium text-fg">{s.timeline}</p>
            </div>
          </div>
        </div>
      </section>

      {s.slug === "whatsapp-crm-lead-systems" && <Configurator />}

      {s.pillar === "create" && (
        <section aria-labelledby="responsible-title" className="py-12">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
            <div className="terminal flex flex-col items-start gap-4 p-7 sm:p-10">
              <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-on-stage-muted">Responsible AI</p>
              <h2
                id="responsible-title"
                className="max-w-[28ch] text-[clamp(1.5rem,2.8vw,2.1rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-on-stage"
              >
                Labelled, consented and approved by a person.
              </h2>
              <p className="max-w-[60ch] text-[16px] leading-relaxed text-on-stage-muted">
                Realistic AI content is labelled. Nobody&rsquo;s face or voice is used without written consent, product
                visuals match the real product, and every delivery comes with a rights note.
              </p>
              <ButtonLink
                href="/responsible-ai"
                variant="secondary"
                arrow
                className="border-white/25 text-on-stage hover:border-white/60 hover:bg-white/5"
              >
                Read the policy
              </ButtonLink>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="service-faq-title" className="py-16">
        <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <h2 id="service-faq-title" className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg">
            Questions about {s.name.toLowerCase()}
          </h2>
          <div className="theme-fade divide-y divide-border border-y border-border">
            {s.faq.map((f) => (
              <details key={f.q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-medium text-fg [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus
                    aria-hidden="true"
                    className="size-5 shrink-0 text-fg-muted transition-transform duration-300 group-open:rotate-45 group-open:text-accent-text"
                  />
                </summary>
                <p className="max-w-[62ch] pb-6 text-[15.5px] leading-relaxed text-fg-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {s.related.length > 0 && (
        <section aria-labelledby="related-title" className="py-16">
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
            <h2 id="related-title" className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg">
              Related work
            </h2>
            <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
              {s.related.map((slug) => (
                <li key={slug}>
                  <CaseCard slug={slug} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="other-services" className="py-12">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <h2 id="other-services" className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">
            Other services
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {[...samePillar, ...otherPillars].map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/services/${o.slug}`}
                  className="inline-flex rounded-full border border-border px-4 py-2 text-[15px] text-fg-2 hover:border-fg/40 hover:text-fg"
                >
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
