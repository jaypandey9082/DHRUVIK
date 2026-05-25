"use client";

import { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Container, SectionEyebrow, SectionHeading } from "@/components/ui";

const STEPS = [
  {
    num: "01",
    title: "Discovery",
    short: "We audit your current operations to find high-leverage automation points.",
    full: "We audit your current operations to find high-leverage automation points. This includes stakeholder interviews, tech stack review, and bottleneck mapping across your entire workflow.",
  },
  {
    num: "02",
    title: "Architecture",
    short: "Mapping out the complete infrastructure required to run the system autonomously.",
    full: "Mapping out the complete infrastructure required to run the system autonomously. Every component — from data pipelines to agent orchestration layers — is designed before a line of code is written.",
  },
  {
    num: "03",
    title: "Build",
    short: "Rapid engineering cycles. You see functional components, not just wireframes.",
    full: "Rapid engineering cycles. You see functional components, not just wireframes. We ship in two-week sprints with live demos, so you stay in control of every decision throughout the build.",
  },
  {
    num: "04",
    title: "Scale",
    short: "Deployment into production with continuous monitoring and automated scaling.",
    full: "Deployment into production with continuous monitoring, automated scaling triggers, and SLA-backed reliability. Your system grows with demand without manual intervention.",
  },
];

export function ProcessSection() {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeStep, setActiveStep] = useState<number>(0);

  // UPGRADE 2 — Scroll progress drives both line fill AND active step
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 60%", "end 40%"],
  });
  const lineWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  // UPGRADE 1 — Scroll-progress-based active step (deterministic)
  // Section is divided into 4 equal buckets: 0-25% = step 0, 25-50% = step 1, etc.
  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (v) => {
      // Clamp to [0,1], divide into 4 buckets
      const clamped = Math.max(0, Math.min(1, v));
      const step = Math.min(3, Math.floor(clamped * 4));
      setActiveStep(step);
    });
    return unsubscribe;
  }, [scrollYProgress]);

  return (
    <section ref={sectionRef} id="process" className="py-20 md:py-32 relative bg-bg-surface/20">
      {/* UPGRADE 3 — step-pulse keyframe injected inline */}
      <style>{`
        @keyframes step-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(10,158,245,0); }
          50% { box-shadow: 0 0 0 6px rgba(10,158,245,0.12); }
        }
        .step-active-pulse {
          animation: step-pulse 2.5s ease-in-out infinite;
        }
      `}</style>

      <Container>
        <div className="flex flex-col items-center text-center mb-20">
          <SectionEyebrow className="mb-4" showBar={false}>Engineering Process</SectionEyebrow>
          <SectionHeading className="mb-6">Deploy. Measure. Iterate.</SectionHeading>
        </div>

        <div className="relative max-w-5xl mx-auto">
          {/* UPGRADE 2 — Animated timeline base + fill */}
          <div
            ref={lineRef}
            className="hidden md:block absolute top-[32px] left-[10%] right-[10%] h-[1px] z-0"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <motion.div
              className="absolute inset-y-0 left-0 h-full rounded-full"
              style={{
                width: lineWidth,
                background: "rgba(10,158,245,0.4)",
              }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-6 relative z-10">
            {STEPS.map((step, i) => {
              const isActive = activeStep === i;
              const isDimmed = !isActive;

              return (
                <div
                  key={step.num}
                  className="flex flex-col items-center gap-0"
                  style={{
                    opacity: isDimmed ? 0.45 : 1,
                    transition: "opacity 0.4s ease",
                  }}
                >
                  {/* UPGRADE 1 + 3 — Active circle highlight + pulse */}
                  <motion.div
                    className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 transition-all duration-500 ${isActive ? "step-active-pulse" : ""}`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                    whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.4, delay: i * 0.1 }}
                    style={{
                      border: isActive
                        ? "1px solid rgba(10,158,245,0.6)"
                        : "1px solid rgba(255,255,255,0.1)",
                      background: isActive
                        ? "rgba(10,158,245,0.08)"
                        : "var(--bg-surface)",
                      boxShadow: isActive
                        ? "0 0 16px rgba(10,158,245,0.2)"
                        : "none",
                      transition: "border-color 0.4s ease, background 0.4s ease, box-shadow 0.4s ease",
                    }}
                  >
                    <span
                      className="text-sm font-mono font-semibold transition-colors duration-400"
                      style={{
                        color: isActive ? "#0A9EF5" : "rgba(255,255,255,0.35)",
                        filter: isActive ? "brightness(1.2)" : "none",
                      }}
                    >
                      {step.num}
                    </span>
                  </motion.div>

                  <div className="text-center">
                    <h4
                      className="text-base font-bold mb-2 transition-colors duration-400"
                      style={{ color: isActive ? "#F0F0F0" : "#8A8AA0" }}
                    >
                      {step.title}
                    </h4>

                    {/* UPGRADE 4 — Expanding description on active */}
                    <div className="overflow-hidden">
                      <motion.p
                        className="text-sm text-text-secondary leading-[1.65] max-w-[220px] mx-auto"
                        animate={{
                          height: "auto",
                        }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                      >
                        {isActive ? step.full : step.short}
                      </motion.p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
