import Link from "next/link";
import { Plus } from "lucide-react";
import { faq } from "@/content/site";
import { jsonLdString } from "@/lib/utils";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Faq({ withSchema = true }: { withSchema?: boolean }) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative py-24 sm:py-32">
      {withSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(schema) }} />
      )}
      <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <SectionHeading
          id="faq-title"
          eyebrow="FAQ"
          title="Questions people ask before they hire us."
        />
        <div className="theme-fade divide-y divide-border border-y border-border">
          {faq.map((f) => (
            <details key={f.q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-medium text-fg [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus
                  aria-hidden="true"
                  className="size-5 shrink-0 text-fg-muted transition-transform duration-300 group-open:rotate-45 group-open:text-accent-text"
                />
              </summary>
              <div className="flex max-w-[62ch] flex-col gap-3 pb-6">
                <p className="text-[15.5px] leading-relaxed text-fg-muted">{f.a}</p>
                {f.link && (
                  <Link
                    href={f.link.href}
                    className="w-fit text-[14.5px] font-medium text-fg-2 underline decoration-fg/20 underline-offset-4 hover:text-fg"
                  >
                    {f.link.label}
                  </Link>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
