import Link from "next/link";
import { about, site } from "@/content/site";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { ProofStrip } from "@/components/sections/ProofStrip";
import { CtaBand } from "@/components/sections/CtaBand";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = pageMetadata({
  title: "About",
  description:
    "DHRUVIK is a Mumbai AI studio, founded by Jay Pandey. We automate repeat work, build apps, internal tools and websites, and make AI videos and visuals.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About DHRUVIK" title={about.title} lead={about.intro} />

      <section aria-label="Our story" className="py-8">
        <div className="mx-auto grid w-full max-w-[1200px] gap-6 px-5 sm:px-8 lg:grid-cols-2">
          {about.paragraphs.map((p) => (
            <p key={p} className="text-[17px] leading-relaxed text-fg-2">
              {p}
            </p>
          ))}
        </div>
      </section>

      <ProofStrip />

      <section aria-labelledby="founder-title" className="py-16 sm:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <div className="terminal flex flex-col gap-5 p-8 sm:p-12 md:max-w-[760px]">
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-on-stage-muted">Founder</p>
            <h2 id="founder-title" className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-on-stage">
              {about.founder.heading}
            </h2>
            <p className="text-[17px] leading-relaxed text-on-stage-muted">{about.founder.body}</p>
            <div>
              <ButtonLink
                href={site.founder.linkedin}
                external
                variant="secondary"
                className="border-white/25 text-on-stage hover:border-white/60 hover:bg-white/5"
              >
                Jay Pandey on LinkedIn
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles-title" className="py-16">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <h2 id="principles-title" className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-fg">
            How we work with clients
          </h2>
          <ul className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
            {about.principles.map((p) => (
              <Card key={p.title} as="li" className="flex flex-col gap-2">
                <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-fg">{p.title}</h3>
                <p className="text-[15.5px] leading-relaxed text-fg-muted">{p.body}</p>
              </Card>
            ))}
          </ul>
          <p className="mt-8 text-[15px] text-fg-muted">
            AI creative work follows our{" "}
            <Link href="/responsible-ai" className="text-fg-2 underline decoration-fg/20 underline-offset-4 hover:text-fg">
              responsible AI policy
            </Link>
            .
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
