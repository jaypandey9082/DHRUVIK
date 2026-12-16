import { HeroFragments } from "@/components/three";
import { TerminalHero } from "@/components/interactive/TerminalHero";
import { hero, site } from "@/content/site";
import { whatsappUrl } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";

export function Hero() {
  return (
    <section
      data-beat="hero"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-16 pt-[calc(var(--header-h)+3rem)]"
    >
      {/* Drifting fragments (also the preloader), behind the headline. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <HeroFragments />
      </div>

      <div className="mx-auto grid w-full max-w-[1200px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
        <div className="flex min-w-0 flex-col items-start gap-7">
          <Pill variant="filled">{hero.eyebrow}</Pill>

          {/* Plain h1 (painted with the first frame, so it can be the LCP element early);
              a transform-only rise keeps the entrance without hiding the text. */}
          <h1
            id="hero-title"
            className="hero-rise max-w-[19ch] text-[clamp(2.4rem,5.4vw,4.6rem)] font-semibold leading-[1] tracking-[-0.045em] text-fg"
          >
            {hero.titleLead} <span className="accent-serif text-accent-text">{hero.titleAccent}</span>
          </h1>

          <div className="flex max-w-[54ch] flex-col gap-2">
            <p className="text-[19px] font-medium leading-snug tracking-[-0.01em] text-fg sm:text-[21px]">
              {hero.tagline}
            </p>
            <p className="text-[17px] leading-relaxed text-fg-muted sm:text-lg">{hero.sub}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink
              href={whatsappUrl(site.contact.whatsappNumber, site.defaultWhatsappMessage)}
              variant="whatsapp"
              size="lg"
            >
              {hero.primaryCta}
            </ButtonLink>
            <ButtonLink href="/audit" variant="secondary" size="lg" arrow>
              {hero.secondaryCta}
            </ButtonLink>
          </div>

          <p className="font-mono text-[12.5px] leading-relaxed text-fg-muted">{hero.proofLine}</p>
        </div>

        <div className="relative w-full min-w-0 lg:justify-self-end">
          <TerminalHero />
        </div>
      </div>
    </section>
  );
}
