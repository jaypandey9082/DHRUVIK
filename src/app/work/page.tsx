import { work } from "@/content/work";
import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { CaseCard } from "@/components/sections/CaseTeaser";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata = pageMetadata({
  title: "Work",
  description:
    "Case studies across finance, product and content teams: reconciliation, AI music search, subscription analytics, audio ad QC, a campaign site and a creative workflow tool. Anonymised.",
  path: "/work",
});

export default function WorkPage() {
  return (
    <>
      <PageHero
        eyebrow="Work"
        title="What we've built, and what it changed."
        lead="These systems were built and shipped by our founder in 2026 for a large Indian media company. Names, brands and internal data are left out. Write-ups of DHRUVIK client projects will follow as clients approve them."
      />
      <section aria-label="Case studies" className="pb-8">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            {work.map((c) => (
              <li key={c.slug}>
                <CaseCard slug={c.slug} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
