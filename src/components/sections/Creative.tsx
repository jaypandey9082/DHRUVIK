import { Showreel } from "@/components/creative/Showreel";
import { creativeSection } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";

/** Create pillar showreel: labelled spec work, with links to the service and the policy. */
export function Creative() {
  return (
    <section id="creative" aria-labelledby="creative-title" className="relative py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading
            id="creative-title"
            eyebrow={creativeSection.eyebrow}
            title={
              <>
                {creativeSection.titleLead}{" "}
                <span className="accent-serif text-accent-text">{creativeSection.titleAccent}</span>
              </>
            }
            lead={creativeSection.intro}
          />
          <div className="flex shrink-0 flex-wrap gap-3 self-start md:self-end">
            <ButtonLink href="/services/ai-video-production" variant="secondary" arrow>
              {creativeSection.videoLink}
            </ButtonLink>
            <ButtonLink href="/responsible-ai" variant="ghost" arrow>
              {creativeSection.policyLink}
            </ButtonLink>
          </div>
        </div>

        <div className="mt-14 min-w-0">
          <Showreel />
        </div>
      </div>
    </section>
  );
}
