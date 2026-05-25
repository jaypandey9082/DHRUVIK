"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Container, SectionEyebrow, SectionHeading } from "@/components/ui";

const TESTIMONIALS = [
  {
    quote:
      "They didn't just build our website — they rebuilt how we think about operations. The automation alone saved us 40 hours every week.",
    author: "Elena R.",
    role: "CTO",
    company: "FinTech Solutions",
  },
  {
    quote:
      "DHRUVIK transformed our manual routing pipelines into a fully autonomous, self-healing digital operation. The precision is unmatched.",
    author: "Marcus T.",
    role: "VP of Infrastructure",
    company: "LogiTech Global",
  },
  {
    quote:
      "An exceptional partner for high-scale enterprise development. Their systems thinking saved us months of engineering effort.",
    author: "Sara W.",
    role: "Head of Digital Ops",
    company: "MedVanguard Systems",
  },
];

export function TestimonialsSection() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [isTestimonialPaused, setIsTestimonialPaused] = useState(false);
  const prefersReduced = useReducedMotion();

  // Auto-rotate testimonials
  useEffect(() => {
    if (isTestimonialPaused) return;
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000); // Changed to 5000ms to match the progress bar
    return () => clearInterval(interval);
  }, [isTestimonialPaused]);

  // UPGRADE 5 — Swipe gesture on testimonials
  let touchStartX = 0;
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (delta < -50) {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }
    if (delta > 50) {
      setActiveTestimonial((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1));
    }
  };

  return (
    <section id="why" className="py-20 md:py-32 bg-bg-surface/30 relative overflow-hidden">
      <div className="absolute right-0 top-0 w-1/3 h-full bg-gradient-to-l from-accent/5 to-transparent pointer-events-none" />
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <SectionEyebrow className="mb-4">Why Us</SectionEyebrow>
            <SectionHeading className="mb-6">We don't build MVP's. We build market leaders.</SectionHeading>
            <p className="text-lg text-text-secondary leading-[1.7] max-w-[600px] mb-8">
              Generic agencies give you generic templates. We operate as your dedicated 
              engineering task force, mapping your business logic into code that scales autonomously.
            </p>
            <ul className="flex flex-col gap-5">
              {[
                "Zero Technical Debt Architecture",
                "Self-Healing Automation Pipelines",
                "Enterprise-Grade Security Standards",
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-4">
                  <div className="w-6 h-6 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                    <svg className="w-3.5 h-3.5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-text-primary font-semibold text-sm">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div 
            className="relative"
            onMouseEnter={() => setIsTestimonialPaused(true)}
            onMouseLeave={() => setIsTestimonialPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            aria-live="polite"
          >
            {/* UPGRADE 3 — Social proof numbers above */}
            <div className="flex items-center justify-center gap-8 mb-12 border-b border-[rgba(255,255,255,0.06)] pb-8">
              <div className="text-center">
                <div className="text-[24px] md:text-[32px] font-bold text-[#F0F0F0] leading-none mb-1">
                  50<sup className="text-[0.6em] text-[#0A9EF5] align-super">+</sup>
                </div>
                <div className="text-[11px] text-[#8A8AA0] uppercase tracking-widest font-semibold">Projects</div>
              </div>
              <div className="w-px h-10 bg-[rgba(255,255,255,0.06)]" />
              <div className="text-center">
                <div className="text-[24px] md:text-[32px] font-bold text-[#F0F0F0] leading-none mb-1">12</div>
                <div className="text-[11px] text-[#8A8AA0] uppercase tracking-widest font-semibold">Industries</div>
              </div>
              <div className="w-px h-10 bg-[rgba(255,255,255,0.06)]" />
              <div className="text-center">
                <div className="text-[24px] md:text-[32px] font-bold text-[#F0F0F0] leading-none mb-1">4.9/5</div>
                <div className="text-[11px] text-[#8A8AA0] uppercase tracking-widest font-semibold">Avg Rating</div>
              </div>
            </div>

            <div className="absolute -inset-4 bg-bg-elevated/50 border border-border-medium rounded-2xl backdrop-blur-sm -z-10" />
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={activeTestimonial}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 20 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="px-8 pb-8 pt-0 flex flex-col items-center text-center"
              >
                {/* UPGRADE 1 — Quote presentation upgrade */}
                <p className="text-[20px] italic text-[#F0F0F0] leading-[1.65] max-w-[640px] mx-auto text-center mb-10">
                  <span className="text-[18px] font-medium text-[#0A9EF5] not-italic mr-1">
                    "{TESTIMONIALS[activeTestimonial].quote.split(' ')[0]}
                  </span>
                  {TESTIMONIALS[activeTestimonial].quote.substring(TESTIMONIALS[activeTestimonial].quote.indexOf(' ') + 1)}"
                </p>

                {/* UPGRADE 2 — Attribution card upgrade */}
                <div className="inline-flex gap-4 items-center bg-[#0C0C10] border border-[rgba(255,255,255,0.07)] rounded-xl px-6 py-4">
                  <div className="w-[44px] h-[44px] rounded-full bg-[rgba(10,158,245,0.08)] border border-[rgba(10,158,245,0.15)] flex items-center justify-center shrink-0">
                    <span className="text-[16px] text-[#0A9EF5] font-semibold">
                      {TESTIMONIALS[activeTestimonial].author.charAt(0)}
                    </span>
                  </div>
                  <div className="text-left">
                    <div className="text-[14px] font-semibold text-[#F0F0F0]">
                      {TESTIMONIALS[activeTestimonial].author}
                    </div>
                    <div className="text-[12px] text-[#8A8AA0] mt-0.5">
                      {TESTIMONIALS[activeTestimonial].role}, {TESTIMONIALS[activeTestimonial].company}
                    </div>
                  </div>
                </div>
              </motion.blockquote>
            </AnimatePresence>
            
            {/* UPGRADE 4 — Progress lines */}
            <div className="flex justify-center gap-3 mt-4 mb-4">
              {TESTIMONIALS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTestimonial(i)}
                  className="relative w-[40px] h-[4px] rounded-full overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgba(10,158,245,0.5)] active:scale-95 transition-transform"
                  style={{ background: "rgba(255,255,255,0.12)" }}
                  aria-label={`Show testimonial ${i + 1}`}
                  data-cursor="pointer"
                >
                  {i === activeTestimonial && (
                    <motion.div
                      className="absolute top-0 left-0 h-full bg-[#0A9EF5]"
                      initial={{ width: "0%" }}
                      animate={isTestimonialPaused ? { width: "100%" } : { width: "100%" }}
                      transition={{ 
                        duration: 5, 
                        ease: "linear",
                      }}
                      key={activeTestimonial}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
