import { auditCta, site } from "@/content/site";
import { whatsappUrl } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Pill";
import { RevealText } from "@/components/ui/RevealText";
import { TerminalCard } from "@/components/ui/TerminalCard";

export function AuditCta() {
  return (
    <section aria-labelledby="audit-cta-title" className="relative py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="theme-fade grid items-center gap-10 rounded-[24px] border border-border bg-surface-2 p-7 sm:p-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="flex flex-col items-start gap-5">
            <Eyebrow>{auditCta.eyebrow}</Eyebrow>
            <RevealText
              as="h2"
              id="audit-cta-title"
              className="max-w-[18ch] text-[clamp(2rem,4vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-fg"
            >
              {auditCta.title}
            </RevealText>
            <p className="max-w-[48ch] text-[17px] leading-relaxed text-fg-muted">{auditCta.body}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink href="/audit" size="lg" arrow>
                {auditCta.cta}
              </ButtonLink>
              <ButtonLink
                href={whatsappUrl(site.contact.whatsappNumber, site.auditWhatsappMessage)}
                variant="secondary"
                size="lg"
              >
                Ask on WhatsApp
              </ButtonLink>
            </div>
          </div>

          <TerminalCard title="audit.txt">
            <p className="text-on-stage-muted"># what we look at</p>
            {auditCta.lookAt.map((x, i) => (
              <p key={x} className={i === 0 ? "mt-2 text-on-stage" : "text-on-stage"}>
                <span className="text-term-green">✓</span> {x}
              </p>
            ))}
            <p className="mt-4 text-on-stage-muted"># you leave with</p>
            {auditCta.leaveWith.map((x, i) => (
              <p key={x} className={i === 0 ? "mt-2 text-on-stage" : "text-on-stage"}>
                <span className="text-orange">→</span> {x}
              </p>
            ))}
          </TerminalCard>
        </div>
      </div>
    </section>
  );
}
