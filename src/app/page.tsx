import type { Metadata } from "next";
import { SceneRoot } from "@/components/three";
import { StageTheme } from "@/components/providers/StageTheme";
import { Hero } from "@/components/sections/Hero";
import { ProofStrip } from "@/components/sections/ProofStrip";
import { Problems } from "@/components/sections/Problems";
import { Story } from "@/components/sections/Story";
import { FlowDemo } from "@/components/sections/FlowDemo";
import { Pillars } from "@/components/sections/Pillars";
import { CaseTeaser } from "@/components/sections/CaseTeaser";
import { Creative } from "@/components/sections/Creative";
import { Process } from "@/components/sections/Process";
import { FounderLine } from "@/components/sections/FounderLine";
import { Engagements } from "@/components/sections/Engagements";
import { AuditCta } from "@/components/sections/AuditCta";
import { Faq } from "@/components/sections/Faq";
import { CloseBeat } from "@/components/sections/CloseBeat";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      {/* Fixed full-viewport 3D layer behind all content. */}
      <SceneRoot />
      <StageTheme />

      <Hero />
      <ProofStrip />
      <Problems />
      <Story />
      {/* "AI in action": tabbed demos, light interlude after the dark stage. */}
      {/* Below the story: the browser skips layout and paint of these until they near the
          viewport (content-visibility), which keeps the first render light on phones. */}
      <div className="cv-auto">
        <FlowDemo />
      </div>
      <div className="cv-auto">
        <Pillars />
      </div>
      <div className="cv-auto">
        <CaseTeaser />
      </div>
      <div className="cv-auto">
        <Creative />
      </div>
      <div className="cv-auto">
        <Process />
        <FounderLine />
      </div>
      {/* TODO(Jay): testimonials section goes here once real, approved client quotes exist. */}
      <div className="cv-auto">
        <Engagements />
        <AuditCta />
      </div>
      <div className="cv-auto">
        <Faq />
      </div>
      <CloseBeat />
    </>
  );
}
