import { responsibleAi, site } from "@/content/site";
import { mailtoUrl, whatsappUrl } from "@/lib/utils";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = pageMetadata({
  title: "Responsible AI policy",
  description:
    "How DHRUVIK uses AI in creative work: realistic AI content is labelled, no likeness or voice without written consent, no fake results, local processing by default and a person approves every frame.",
  path: "/responsible-ai",
});

export default function ResponsibleAiPage() {
  return (
    <>
      <PageHero eyebrow={responsibleAi.eyebrow} title={responsibleAi.title} lead={responsibleAi.lead} />

      <section aria-label="Policy" className="pb-16">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <ol className="theme-fade max-w-[820px] divide-y divide-border border-y border-border">
            {responsibleAi.points.map((p, i) => (
              <li key={p.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 py-7 sm:grid-cols-[3.5rem_minmax(0,1fr)]">
                <span aria-hidden="true" className="pt-1 font-mono text-[13px] text-accent-label">
                  0{i + 1}
                </span>
                <div className="flex flex-col gap-2">
                  <h2 className="text-[clamp(1.25rem,2.2vw,1.5rem)] font-semibold leading-snug tracking-[-0.02em] text-fg">
                    {p.title}
                  </h2>
                  <p className="max-w-[62ch] text-[16.5px] leading-relaxed text-fg-2">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-12 flex max-w-[820px] flex-col items-start gap-5">
            <p className="text-[16.5px] leading-relaxed text-fg-muted">{responsibleAi.contact}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={whatsappUrl(site.contact.whatsappNumber, "Hi DHRUVIK, I have a question about your responsible AI policy.")}
                variant="whatsapp"
              >
                WhatsApp us
              </ButtonLink>
              {site.contact.email && (
                <ButtonLink href={mailtoUrl(site.contact.email, "Responsible AI policy")} variant="secondary">
                  Email us
                </ButtonLink>
              )}
            </div>
            <p className="font-mono text-[12.5px] text-fg-muted">{responsibleAi.updated}</p>
          </div>
        </div>
      </section>
    </>
  );
}
