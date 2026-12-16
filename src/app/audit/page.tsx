import { Suspense } from "react";
import { Check } from "lucide-react";
import { auditPage, process, site } from "@/content/site";
import { whatsappUrl } from "@/lib/utils";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { ContactForm } from "@/components/sections/ContactForm";
import { AuditForm } from "@/components/sections/AuditForm";
import { AuditSystemSummary } from "@/components/sections/AuditSystemSummary";
import { Faq } from "@/components/sections/Faq";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TerminalCard } from "@/components/ui/TerminalCard";

export const metadata = pageMetadata({
  title: "Free AI audit (30 min)",
  description:
    "A free 30-minute call where we look at where your team's time goes and what AI could take off your plate, then send you a written list of what to fix first.",
  path: "/audit",
});

export default function AuditPage() {
  return (
    <>
      <PageHero eyebrow={auditPage.eyebrow} title={auditPage.title} lead={auditPage.sub}>
        <div className="flex flex-wrap gap-3 pt-2">
          <ButtonLink href="#book" size="lg" arrow>
            Request the audit
          </ButtonLink>
          <ButtonLink
            href={whatsappUrl(site.contact.whatsappNumber, site.auditWhatsappMessage)}
            variant="whatsapp"
            size="lg"
            className="bg-transparent text-fg ring-1 ring-fg/20 hover:bg-fg/[0.04]"
          >
            Book on WhatsApp
          </ButtonLink>
        </div>
      </PageHero>

      <section aria-label="What the audit covers" className="py-12">
        <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] gap-4 px-5 sm:px-8 lg:grid-cols-2">
          <Card className="flex flex-col gap-5">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">What you get</h2>
            <ul className="flex flex-col gap-3">
              {auditPage.youGet.map((x) => (
                <li key={x} className="flex items-start gap-3 text-[16px] leading-relaxed text-fg-2">
                  <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-accent-text" />
                  {x}
                </li>
              ))}
            </ul>
          </Card>
          <Card className="flex flex-col gap-5">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">It&rsquo;s for you if</h2>
            <ul className="flex flex-col gap-3">
              {auditPage.forWho.map((x) => (
                <li key={x} className="flex items-start gap-3 text-[16px] leading-relaxed text-fg-2">
                  <span aria-hidden="true" className="mt-[0.65em] size-1.5 shrink-0 rounded-full bg-orange" />
                  {x}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      <section id="book" aria-labelledby="book-title" className="py-16 sm:py-24">
        <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div className="flex flex-col gap-6">
            <h2 id="book-title" className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-fg">
              Request your audit
            </h2>
            <Suspense fallback={null}>
              <AuditSystemSummary />
            </Suspense>
            <p className="text-[17px] leading-relaxed text-fg-muted">{auditPage.prepare}</p>
            <p className="text-[17px] leading-relaxed text-fg-muted">{auditPage.noPitch}</p>
            <TerminalCard title="after-the-audit.txt">
              {process.steps.map((s) => (
                <p key={s.title} className="text-on-stage">
                  <span className="text-orange">{s.index}</span> {s.title.toLowerCase()}{" "}
                  <span className="text-on-stage-muted">· {s.duration.toLowerCase()}</span>
                </p>
              ))}
            </TerminalCard>
          </div>
          <div className="theme-fade rounded-[var(--radius-card)] border border-border bg-surface p-6 shadow-[var(--shadow-card)] sm:p-8">
            <Suspense fallback={<ContactForm source="audit" />}>
              <AuditForm />
            </Suspense>
          </div>
        </div>
      </section>

      <Faq withSchema={false} />
    </>
  );
}
