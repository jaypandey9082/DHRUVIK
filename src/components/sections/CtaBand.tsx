import { auditName, site } from "@/content/site";
import { whatsappUrl } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";

/** Closing call to action for inner pages. */
export function CtaBand({
  title = "Not sure where to start? Book the free 30-minute AI audit.",
  body = "We'll look at where your team's time goes and send you a written list of what to fix first.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section aria-labelledby="cta-band-title" className="relative py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="terminal flex flex-col items-start gap-6 p-8 sm:p-12 md:flex-row md:items-end md:justify-between">
          <div className="flex max-w-[44ch] flex-col gap-3">
            <h2 id="cta-band-title" className="text-[clamp(1.75rem,3.4vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-on-stage">
              {title}
            </h2>
            <p className="text-[16px] leading-relaxed text-on-stage-muted">{body}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/audit" size="lg" arrow className="bg-on-stage text-ink hover:bg-white">
              {auditName}
            </ButtonLink>
            <ButtonLink
              href={whatsappUrl(site.contact.whatsappNumber, site.defaultWhatsappMessage)}
              variant="secondary"
              size="lg"
              className="border-white/25 text-on-stage hover:border-white/60 hover:bg-white/5"
            >
              WhatsApp us
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
