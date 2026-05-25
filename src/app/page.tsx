import dynamic from "next/dynamic";
import { Container } from "@/components/ui";

import { Navbar } from "@/components/sections/Navbar";
import { HeroSection } from "@/components/sections/HeroSection";
import { ParticleBackground } from "@/components/sections/ParticleBackground";
import { ContactModal } from "@/components/sections/ContactModal";
import { Footer } from "@/components/sections/Footer";

// Lazy load below-fold sections
const ServicesSection = dynamic(() => import("@/components/sections/ServicesSection").then((mod) => mod.ServicesSection));
const ProcessSection = dynamic(() => import("@/components/sections/ProcessSection").then((mod) => mod.ProcessSection));
const PortfolioSection = dynamic(() => import("@/components/sections/PortfolioSection").then((mod) => mod.PortfolioSection));
const TestimonialsSection = dynamic(() => import("@/components/sections/TestimonialsSection").then((mod) => mod.TestimonialsSection));
const CTASection = dynamic(() => import("@/components/sections/CTASection").then((mod) => mod.CTASection));

export default function Home() {
  return (
    <>
      <ParticleBackground />
      <Navbar />

      <main id="main-content" className="relative z-10">
        <HeroSection />

        <section className="py-10 border-y border-border-subtle bg-bg-surface/20 overflow-hidden">
          <Container className="flex items-center">
            {/* UPGRADE 3: Trust statement prefix */}
            <span className="text-[12px] text-[#555568] uppercase tracking-[0.14em] font-semibold mr-6 flex-shrink-0">
              Working across
            </span>
            
            {/* UPGRADE 4: Gradient fade edges */}
            <div className="flex-1 overflow-hidden marquee-mask relative flex items-center">
              {/* UPGRADE 1: Marquee animation & duplication */}
              <div className="flex items-center w-max animate-marquee hover:[animation-play-state:paused]">
                {[...["Fintech", "Healthcare", "E-commerce", "Real Estate", "EdTech", "Manufacturing", "Logistics", "SaaS"], ...["Fintech", "Healthcare", "E-commerce", "Real Estate", "EdTech", "Manufacturing", "Logistics", "SaaS"]].map((ind, i) => (
                  <div key={`${ind}-${i}`} className="flex items-center">
                    <span className="text-text-tertiary font-bold tracking-[0.15em] uppercase text-sm select-none hover:text-text-secondary transition-colors whitespace-nowrap">
                      {ind}
                    </span>
                    {/* UPGRADE 2: Item separator */}
                    <span className="text-[#333344] mx-6 select-none font-bold">·</span>
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>

        <ServicesSection />
        <ProcessSection />
        <PortfolioSection />
        <TestimonialsSection />
        <CTASection />
      </main>

      <Footer />
      <ContactModal />
    </>
  );
}
