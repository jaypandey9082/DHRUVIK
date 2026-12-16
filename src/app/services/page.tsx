import { pageMetadata } from "@/app/_lib/metadata";
import { PageHero } from "@/components/sections/PageHero";
import { Services } from "@/components/sections/Services";
import { CtaBand } from "@/components/sections/CtaBand";

export const metadata = pageMetadata({
  title: "Services",
  description:
    "Automate, Build, Create: AI automation, AI agents and WhatsApp lead systems; apps, internal tools and websites; AI video, avatars and product visuals. DHRUVIK, Mumbai.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Services"
        title={
          <>
            Automate. Build. <span className="accent-serif text-accent-text">Create.</span>
          </>
        }
        lead="Eight services in three groups. Most clients start with one problem, and everything we build shares the same data, so nothing is typed twice."
      />
      <div className="pb-8">
        <Services />
      </div>
      <CtaBand />
    </>
  );
}
