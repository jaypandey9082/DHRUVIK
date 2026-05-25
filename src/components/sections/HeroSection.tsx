"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, useScroll, useTransform, useReducedMotion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Container, SectionEyebrow, Button } from "@/components/ui";
import { openContactModal } from "./ContactModal";

// ── UPGRADE 3: useCountUp hook ──────────────────────────────
function useCountUp(target: number, duration: number, isInView: boolean, suffix: string = "") {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      // easeOut curve
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isInView, target, duration]);

  return count;
}

export function HeroSection() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-50px" });

  const { scrollY, scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const yTranslate = useTransform(scrollY, [0, 300], [0, -50]);

  // UPGRADE 5: scroll indicator visibility (fade out after hero)
  const indicatorOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 1, 0]);

  // UPGRADE 3: animated counters
  const projectCount = useCountUp(50, 1.5, statsInView);
  const industryCount = useCountUp(12, 1.5, statsInView);
  const retentionCount = useCountUp(100, 1.5, statsInView);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setMousePos({ x, y });
  };

  return (
    <section ref={sectionRef} className="pt-32 md:pt-40 pb-20 md:pb-32 overflow-hidden relative hero-dot-grid">

      {/* ── UPGRADE 2: Ambient background depth ────────────── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: [
            "radial-gradient(ellipse 55% 50% at 20% 40%, rgba(10,158,245,0.04) 0%, transparent 65%)",
            "radial-gradient(ellipse 30% 30% at 80% 70%, rgba(10,158,245,0.02) 0%, transparent 60%)",
          ].join(", "),
        }}
      />
      {/* Noise texture layer */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.02]" xmlns="http://www.w3.org/2000/svg">
        <filter id="hero-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hero-noise)" />
      </svg>

      <Container>
        <motion.div
          style={prefersReduced ? { opacity } : { opacity, y: yTranslate }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
        >
          <div className="lg:col-span-7 flex flex-col gap-6">
            <SectionEyebrow>AI Systems • Digital Infrastructure</SectionEyebrow>

            {/* ── UPGRADE 1: Headline weight contrast ────────── */}
            <h1 className="text-[40px] sm:text-[56px] lg:text-[72px] tracking-[-0.04em] leading-[1.05]">
              <span className="block font-light text-[#8A8AA0]">Build</span>
              <span className="block font-extrabold text-[#F0F0F0]">Smarter Systems.</span>
              <span className="block font-normal text-[#F0F0F0]">
                Run on{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-[#4DC9F6]">
                  Intelligence.
                </span>
              </span>
            </h1>

            <p className="text-[16px] md:text-[18px] leading-[1.70] text-text-secondary w-full md:max-w-[560px]">
              We design and implement autonomous pipelines, scalable web architectures, 
              and AI systems that replace manual chaos with engineering precision.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Button variant="primary" onClick={openContactModal} className="group w-full sm:w-auto">
                Initiate Project
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 stroke-[1.5]" />
              </Button>
              <Button variant="ghost" onClick={openContactModal} className="w-full sm:w-auto">
                View Architecture
              </Button>
            </div>

            {/* ── UPGRADE 4: Hero CTA micro-copy ─────────────── */}
            <p className="text-[12px] text-[#555568] tracking-[0.14em] uppercase font-medium -mt-2">
              No retainer required. First consultation is free.
            </p>

            {/* ── UPGRADE 3: Animated counter stats ──────────── */}
            <div ref={statsRef} className="flex flex-wrap items-center mt-8 gap-8 border-t border-border-subtle pt-8">
              <div className="flex flex-col">
                <span className="block text-3xl font-bold text-text-primary tabular-nums">
                  {projectCount}+
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-text-tertiary">Projects Delivered</span>
              </div>
              <div className="w-[1px] h-8 bg-border-subtle" />
              <div className="flex flex-col">
                <span className="block text-3xl font-bold text-text-primary tabular-nums">
                  {industryCount}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-text-tertiary">Industries Served</span>
              </div>
              <div className="w-[1px] h-8 bg-border-subtle" />
              <div className="flex flex-col">
                <span className="block text-3xl font-bold text-text-primary tabular-nums">
                  {retentionCount}%
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-text-tertiary">Client Retention</span>
              </div>
            </div>
          </div>

          <div
            className="lg:col-span-5 flex items-center justify-center relative min-h-[450px] lg:-translate-y-16 xl:-translate-y-24"
            onMouseMove={handleMouseMove}
          >
            <motion.div
              style={{
                rotateX: mousePos.y * 15,
                rotateY: -mousePos.x * 15,
                transformStyle: "preserve-3d",
              }}
              className="relative w-[320px] h-[320px] sm:w-[400px] sm:h-[400px] transition-transform duration-300 ease-out"
            >
              <svg
                className="w-full h-full absolute inset-0 drop-shadow-[0_0_20px_rgba(10,158,245,0.15)] animate-[spin_60s_linear_infinite]"
                viewBox="0 0 100 100"
              >
                <polygon
                  className="opacity-70"
                  fill="rgba(10,158,245,0.02)"
                  points="10,50 30,20 70,20 90,50 70,80 30,80"
                  stroke="var(--accent)"
                  strokeWidth="0.4"
                />
                <polygon
                  fill="rgba(10,158,245,0.04)"
                  points="30,20 50,50 30,80 10,50"
                  stroke="var(--accent)"
                  strokeWidth="0.4"
                />
                <polygon
                  fill="rgba(10,158,245,0.01)"
                  points="70,20 50,50 70,80 90,50"
                  stroke="var(--accent)"
                  strokeWidth="0.4"
                />
                <line stroke="var(--accent)" strokeDasharray="1 2" strokeWidth="0.2" x1="30" x2="70" y1="20" y2="80" />
                <line stroke="var(--accent)" strokeDasharray="1 2" strokeWidth="0.2" x1="70" x2="30" y1="20" y2="80" />
                <circle cx="50" cy="50" fill="none" r="15" stroke="var(--accent)" strokeWidth="0.15" className="opacity-60" />
                <circle cx="50" cy="50" fill="none" r="25" stroke="var(--accent)" strokeWidth="0.08" className="opacity-40" />
              </svg>

              <svg
                className="w-full h-full absolute inset-0 transform rotate-45 scale-90 animate-[spin_40s_linear_infinite_reverse] opacity-50"
                viewBox="0 0 100 100"
              >
                <polygon
                  fill="rgba(10,158,245,0.02)"
                  points="50,10 80,50 50,90 20,50"
                  stroke="var(--accent)"
                  strokeWidth="0.15"
                />
                <line stroke="var(--accent)" strokeWidth="0.1" x1="50" x2="50" y1="10" y2="90" />
                <line stroke="var(--accent)" strokeWidth="0.1" x1="20" x2="80" y1="50" y2="50" />
              </svg>

              <div className="absolute w-[200px] h-[200px] bg-accent/5 blur-[70px] rounded-full top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            </motion.div>

            <div className="group absolute right-[10%] top-[20%] w-64 p-4 rounded-xl border border-border-medium bg-bg-elevated/80 backdrop-blur-md transition-colors hover:border-[rgba(10,158,245,0.3)] cursor-default">
              <div className="flex items-center gap-3 mb-3 group-hover:scale-105 transition-transform origin-left duration-200">
                <div className="w-2 h-2 rounded-full bg-[#00FF00] animate-pulse" />
                <span className="text-xs font-mono text-text-secondary">SYSTEM.ACTIVE</span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="h-1.5 w-full bg-border-strong rounded overflow-hidden">
                  <div className="h-full bg-accent w-[85%] rounded animate-pulse" />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-text-tertiary">
                  <span>THROUGHPUT</span>
                  <span className="text-accent">14.2k ops/s</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </Container>

      {/* ── UPGRADE 5: Scroll velocity indicator ───────────── */}
      <motion.div
        className="hidden lg:block fixed right-6 top-1/2 -translate-y-1/2 z-40"
        style={{ opacity: indicatorOpacity }}
      >
        <div className="relative w-[1px] h-20 bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 w-full rounded-full"
            style={{
              height: useTransform(scrollYProgress, [0, 1], ["0%", "100%"]),
              backgroundColor: "rgba(10,158,245,0.4)",
            }}
          />
        </div>
      </motion.div>
    </section>
  );
}
