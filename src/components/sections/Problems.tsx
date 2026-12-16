import { ProblemPicker } from "@/components/interactive/ProblemPicker";
import { problemsSection } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";

/**
 * "Where is the time going?" Problem picker on the home page.
 * `data-scene="configurator"` lets the 3D network highlight nodes while this
 * section is in view; the content keeps the right ~40% free on lg screens,
 * where the network sits.
 */
export function Problems() {
  return (
    <section
      id="problems"
      data-scene="configurator"
      aria-labelledby="problems-title"
      className="relative scroll-mt-[var(--header-h)] py-24 sm:py-32"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="flex min-w-0 flex-col gap-12 lg:max-w-[60%]">
          <SectionHeading
            id="problems-title"
            eyebrow={problemsSection.eyebrow}
            title={problemsSection.title}
            lead={problemsSection.intro}
          />
          <div className="min-w-0">
            <ProblemPicker />
          </div>
        </div>
      </div>
    </section>
  );
}
