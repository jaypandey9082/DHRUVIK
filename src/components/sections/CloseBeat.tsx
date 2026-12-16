import { auditName, closeBeat, site } from "@/content/site";
import { whatsappUrl } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { RevealText } from "@/components/ui/RevealText";

export function CloseBeat() {
  return (
    <section
      data-beat="close"
      aria-labelledby="close-title"
      className="relative flex min-h-[100svh] items-end pb-24 pt-[46svh]"
    >
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center gap-7 px-5 text-center sm:px-8">
        <RevealText
          as="h2"
          id="close-title"
          className="max-w-[18ch] text-[clamp(2.4rem,5.5vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-fg"
        >
          {closeBeat.title}
        </RevealText>
        <p className="max-w-[46ch] text-[17px] leading-relaxed text-fg-muted sm:text-lg">{closeBeat.body}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <ButtonLink
            href={whatsappUrl(site.contact.whatsappNumber, site.defaultWhatsappMessage)}
            variant="whatsapp"
            size="lg"
          >
            WhatsApp us
          </ButtonLink>
          <ButtonLink href="/audit" variant="secondary" size="lg" arrow>
            {auditName}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
