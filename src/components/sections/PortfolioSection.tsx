"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Container, SectionEyebrow, SectionHeading, Button } from "@/components/ui";
import { openContactModal } from "./ContactModal";

type ProjectCategory = "ALL" | "AI SYSTEM" | "AUTOMATION" | "WEB PRODUCT";

const PROJECTS = [
  {
    title: "Global Logistics AI Routing",
    category: "AUTOMATION" as ProjectCategory,
    desc: "End-to-end predictive modeling system that reduced transit times across 40 nodes by analyzing real-time weather and traffic.",
    metricValue: "-24%",
    metricLabel: "Fuel Consumption",
    link: "#",
    tag: "AUTOMATION",
    visual: "chart",
  },
  {
    title: "Fintech Analytics Hub",
    category: "WEB PRODUCT" as ProjectCategory,
    desc: "Real-time trading dashboard handling 10k+ events per second with zero perceived latency.",
    metricValue: "<10ms",
    metricLabel: "Latency",
    link: "#",
    tag: "WEB PRODUCT",
    visual: "dashboard",
  },
  {
    title: "Healthcare Data Pipeline",
    category: "AI SYSTEM" as ProjectCategory,
    desc: "HIPAA-compliant LLM orchestration layer for processing unstructured medical records at scale.",
    metricValue: "99.9%",
    metricLabel: "Accuracy",
    link: "#",
    tag: "AI SYSTEM",
    visual: "nodes",
  },
];

// ── Wireframe mockup component for UPGRADE 4 ────────────────
function WireframeMockup({ type }: { type: string }) {
  if (type === "chart") {
    return (
      <div className="w-full max-w-sm border border-[rgba(255,255,255,0.06)] rounded-lg bg-bg-surface p-4 relative shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent pointer-events-none rounded-lg" />
        {/* Title bar */}
        <div className="flex gap-1.5 mb-3 border-b border-[rgba(255,255,255,0.06)] pb-2">
          <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
          <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
          <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
        </div>
        {/* Header block */}
        <div className="w-1/2 h-2.5 bg-white/10 rounded mb-4" />
        {/* Content blocks */}
        <div className="flex gap-3 mb-3">
          <div className="h-6 flex-1 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded" />
          <div className="h-6 flex-1 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded" />
          <div className="h-6 w-8 bg-[rgba(10,158,245,0.15)] border border-[rgba(10,158,245,0.2)] rounded" />
        </div>
        {/* Chart area */}
        <div className="h-28 bg-[rgba(255,255,255,0.02)] rounded border border-[rgba(255,255,255,0.05)] relative overflow-hidden">
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path d="M0 100 C 20 80, 40 90, 60 40 S 80 60, 100 20 L 100 100 Z" fill="rgba(10,158,245,0.08)" />
            <path d="M0 100 C 20 80, 40 90, 60 40 S 80 60, 100 20" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
          </svg>
        </div>
      </div>
    );
  }

  if (type === "dashboard") {
    return (
      <div className="w-full max-w-[240px] border border-[rgba(255,255,255,0.06)] bg-bg-surface rounded-lg shadow-2xl p-4 flex flex-col gap-3">
        {/* Header bar */}
        <div className="h-[1px] w-full bg-[rgba(255,255,255,0.06)]" />
        <div className="w-2/3 h-2 bg-white/10 rounded" />
        <div className="w-full h-2 bg-white/5 rounded" />
        {/* Content blocks */}
        <div className="grid grid-cols-3 gap-1.5 mt-1">
          <div className="h-10 bg-[rgba(10,158,245,0.1)] border border-[rgba(10,158,245,0.2)] rounded flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-[rgba(10,158,245,0.4)]" />
          </div>
          <div className="h-10 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded" />
          <div className="h-10 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded" />
        </div>
        {/* Bottom blocks */}
        <div className="flex gap-2">
          <div className="h-5 flex-1 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded" />
          <div className="h-5 flex-1 bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded" />
        </div>
      </div>
    );
  }

  // nodes
  return (
    <div className="w-full max-w-[180px] h-[180px] border border-[rgba(255,255,255,0.06)] bg-bg-surface rounded-lg shadow-2xl flex items-center justify-center relative">
      {/* Header line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-[rgba(255,255,255,0.06)]" />
      <svg className="w-full h-full p-6 text-accent/20" viewBox="0 0 100 100" fill="none" stroke="currentColor">
        <circle cx="50" cy="50" r="10" fill="currentColor" className="text-accent" />
        <circle cx="20" cy="20" r="6" />
        <circle cx="80" cy="20" r="6" />
        <circle cx="20" cy="80" r="6" />
        <circle cx="80" cy="80" r="6" />
        <line x1="20" y1="20" x2="50" y2="50" strokeWidth="1.5" />
        <line x1="80" y1="20" x2="50" y2="50" strokeWidth="1.5" />
        <line x1="20" y1="80" x2="50" y2="50" strokeWidth="1.5" />
        <line x1="80" y1="80" x2="50" y2="50" strokeWidth="1.5" />
      </svg>
      {/* Accent block */}
      <div className="absolute bottom-3 right-3 w-8 h-3 bg-[rgba(10,158,245,0.15)] border border-[rgba(10,158,245,0.25)] rounded" />
    </div>
  );
}

export function PortfolioSection() {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>("ALL");
  const prefersReduced = useReducedMotion();

  const filteredProjects = PROJECTS.filter((p) => activeCategory === "ALL" || p.category === activeCategory);

  return (
    <section id="portfolio" className="py-20 md:py-40">
      <Container>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <SectionEyebrow className="mb-4">Selected Work</SectionEyebrow>
            <SectionHeading>Projects that moved the needle.</SectionHeading>
          </div>

          <div className="flex flex-wrap gap-2 select-none">
            {(["ALL", "AI SYSTEM", "AUTOMATION", "WEB PRODUCT"] as ProjectCategory[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  activeCategory === cat
                    ? "bg-accent text-cta-text"
                    : "bg-bg-surface border border-border-subtle text-text-secondary hover:border-border-medium hover:text-text-primary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((p) => {
              const isFeatured = p.visual === "chart";
              return (
                <motion.div
                  layout={!prefersReduced}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                  animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  key={p.title}
                  className={`${isFeatured ? "col-span-1 lg:col-span-12" : "col-span-1 lg:col-span-6"} group`}
                  whileHover="cardHovered"
                  data-cursor="pointer"
                >
                  {/* UPGRADE 3 — Hover lift + bottom accent line */}
                  <div
                    className="rounded-xl border overflow-hidden h-full min-h-[400px] relative flex flex-col md:flex-row"
                    style={{
                      background: "var(--bg-surface)",
                      borderColor: "rgba(255,255,255,0.08)",
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.04)",
                      transition: "border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget;
                      el.style.borderColor = "rgba(10,158,245,0.2)";
                      el.style.transform = "translateY(-4px)";
                      el.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.04), 0 12px 40px rgba(0,0,0,0.3)";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget;
                      el.style.borderColor = "rgba(255,255,255,0.08)";
                      el.style.transform = "translateY(0)";
                      el.style.boxShadow = "inset 0 1px 0 rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.04)";
                    }}
                  >
                    {/* Bottom accent line — animates width on hover */}
                    <div
                      className="absolute bottom-0 left-0 h-[2px] w-0 group-hover:w-full transition-all duration-[400ms] ease-out"
                      style={{
                        background: "linear-gradient(90deg, #0A9EF5 0%, rgba(10,158,245,0) 100%)",
                      }}
                    />

                    {/* Text content */}
                    <div className={`p-8 md:p-10 flex flex-col justify-between ${isFeatured ? "w-full md:w-[40%]" : "w-full md:w-1/2"} h-full`}>
                      <div>
                        {/* UPGRADE 2 — Category tag pill */}
                        <span
                          className="inline-block px-2.5 py-1 rounded-full text-[10px] tracking-[0.12em] uppercase font-semibold mb-6"
                          style={{
                            color: "#0A9EF5",
                            background: "rgba(10,158,245,0.06)",
                            border: "1px solid rgba(10,158,245,0.12)",
                          }}
                        >
                          {p.tag}
                        </span>
                        <SectionHeading size="card" className="mb-3">{p.title}</SectionHeading>
                        <p className="text-sm text-text-secondary leading-[1.65] mb-6">
                          {p.desc}
                        </p>
                      </div>
                      <div>
                        {/* UPGRADE 1 — Metric badge */}
                        <div
                          className="inline-flex flex-col items-start px-4 py-2.5 rounded-xl mb-4"
                          style={{
                            background: "rgba(10,158,245,0.08)",
                            border: "1px solid rgba(10,158,245,0.15)",
                          }}
                        >
                          <span className="text-[24px] font-bold text-[#0A9EF5] leading-tight">{p.metricValue}</span>
                          <span className="text-[11px] text-[#8A8AA0] font-medium mt-0.5">{p.metricLabel}</span>
                        </div>

                        {/* UPGRADE 3 — "View Case Study" slides up on hover */}
                        <motion.div
                          className="flex items-center gap-2 text-[#0A9EF5] text-xs font-semibold uppercase tracking-widest mt-4"
                          variants={{
                            cardHovered: { opacity: 1, y: 0 },
                          }}
                          initial={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.3, ease: "easeOut" }}
                        >
                          View Case Study <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
                        </motion.div>
                      </div>
                    </div>

                    {/* UPGRADE 4 — Visual mockup area */}
                    <div className={`shrink-0 ${isFeatured ? "w-full md:w-[60%] h-[320px] md:h-auto" : "w-full md:w-1/2 h-[260px] md:h-auto"} bg-bg-elevated border-t md:border-t-0 md:border-l border-[rgba(255,255,255,0.06)] relative flex items-center justify-center p-8 overflow-hidden`}>
                      {/* Subtle grid texture */}
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
                          backgroundSize: "20px 20px",
                        }}
                      />
                      <WireframeMockup type={p.visual} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* UPGRADE 5 — Portfolio CTA row */}
        <div
          className="flex flex-col sm:flex-row items-center gap-4 mt-12 pt-8"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          <span className="text-[16px] text-[#F0F0F0] font-medium flex-shrink-0">
            Have a project in mind?
          </span>
          <div
            className="hidden sm:block flex-1 h-[1px]"
            style={{
              backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 4px, transparent 4px, transparent 12px)",
            }}
          />
          <Button variant="ghost" onClick={openContactModal} className="flex-shrink-0 group" data-cursor="pointer">
            Let&apos;s talk
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-[3px] stroke-[1.5]" />
          </Button>
        </div>
      </Container>
    </section>
  );
}
