"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Cpu, Globe, GitFork, Network, ArrowRight, type LucideIcon } from "lucide-react";
import { Container, SectionEyebrow, SectionHeading } from "@/components/ui";

type Service = {
  Icon: LucideIcon;
  title: string;
  desc: string;
};

const SERVICES: Service[] = [
  {
    Icon: Network,
    title: "AI Systems Architecture",
    desc: "We build custom LLM orchestration layers, RAG pipelines, and autonomous agents that map directly to your business logic.",
  },
  {
    Icon: Cpu,
    title: "Workflow Automation",
    desc: "Eliminate manual bottlenecks. We deploy self-healing, robust automation networks connecting your fragmented software stacks.",
  },
  {
    Icon: Globe,
    title: "High-Performance Web Products",
    desc: "Your digital footprint should be as fast as your operations. We build Next.js ecosystems designed for sub-second latency.",
  },
  {
    Icon: GitFork,
    title: "Infrastructure Scaling",
    desc: "From monolithic teardowns to microservice deployments. We architect the serverless foundations you need to 10x your volume.",
  },
];

export function ServicesSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section id="services" className="py-20 md:py-40 relative overflow-hidden">
      {/* UPGRADE 5 — Diagonal line texture at 1.5% opacity */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ opacity: 0.015 }}
      >
        <defs>
          <pattern id="diag-lines" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(255,255,255,1)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#diag-lines)" />
      </svg>

      <Container className="relative z-10">
        <div className="flex flex-col items-center text-center mb-24">
          <SectionEyebrow className="mb-4" showBar={false}>What We Build</SectionEyebrow>
          <SectionHeading className="mb-6">Infrastructure for the AI era.</SectionHeading>
          <p className="text-[18px] leading-[1.70] text-text-secondary max-w-[560px]">
            Four integrated disciplines. One system. Your growth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SERVICES.map((service, index) => (
            <motion.div
              key={service.title}
              className="group h-full"
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 30 }}
              whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              whileHover="cardHovered"
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              data-cursor="pointer"
            >
              {/* UPGRADE 1 & 2 — Glass edge + hover glow */}
              <div
                className="h-full rounded-xl flex flex-col p-8 relative overflow-hidden"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  boxShadow: [
                    "inset 0 1px 0 rgba(255,255,255,0.07)",
                    "inset 0 0 0 1px rgba(255,255,255,0.05)",
                  ].join(", "),
                  transition: [
                    "border-color 0.3s ease",
                    "background-color 0.3s ease",
                    "transform 0.25s ease",
                    "box-shadow 0.3s ease",
                  ].join(", "),
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "rgba(10,158,245,0.2)";
                  el.style.backgroundColor = "rgba(10,158,245,0.025)";
                  el.style.boxShadow = [
                    "inset 0 1px 0 rgba(255,255,255,0.07)",
                    "inset 0 0 0 1px rgba(255,255,255,0.05)",
                    "0 0 0 1px rgba(10,158,245,0.15)",
                    "0 8px 32px rgba(10,158,245,0.06)",
                  ].join(", ");
                  el.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.borderColor = "rgba(255,255,255,0.06)";
                  el.style.backgroundColor = "var(--bg-surface)";
                  el.style.boxShadow = [
                    "inset 0 1px 0 rgba(255,255,255,0.07)",
                    "inset 0 0 0 1px rgba(255,255,255,0.05)",
                  ].join(", ");
                  el.style.transform = "translateY(0px)";
                }}
              >
                {/* UPGRADE 3 — Icon badge */}
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-6 flex-shrink-0"
                  style={{
                    background: "rgba(10,158,245,0.06)",
                    border: "1px solid rgba(10,158,245,0.10)",
                  }}
                >
                  <service.Icon
                    className="text-[#0A9EF5]"
                    size={18}
                    strokeWidth={1.5}
                  />
                </div>

                <h3 className="text-xl font-bold text-text-primary mb-3 leading-[1.3]">
                  {service.title}
                </h3>
                <p className="text-sm text-text-secondary leading-[1.65] flex-grow">
                  {service.desc}
                </p>

                {/* UPGRADE 4 — Card footer action (slides up on hover) */}
                <div
                  className="mt-6 pt-5 flex items-center gap-2 relative"
                  style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                >
                  <motion.div
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#0A9EF5]"
                    variants={{
                      cardHovered: { opacity: 1, y: 0 },
                    }}
                    initial={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <span>Learn more</span>
                    <ArrowRight size={12} strokeWidth={2} />
                  </motion.div>
                  {/* Resting label — fades out on hover */}
                  <motion.span
                    className="text-xs font-semibold text-text-tertiary absolute"
                    variants={{
                      cardHovered: { opacity: 0 },
                    }}
                    initial={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                  >
                    Explore →
                  </motion.span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Container>
    </section>
  );
}
