"use client";

import { useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle, Clock, Shield } from "lucide-react";
import { Container } from "@/components/ui";
import { openContactModal } from "./ContactModal";

export function CTASection() {
  const prefersReduced = useReducedMotion();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // UPGRADE 3 — Magnetic button hover effect
  useEffect(() => {
    const btn = buttonRef.current;
    if (!btn || prefersReduced) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      // Max ±4px movement
      const moveX = (x / (rect.width / 2)) * 4;
      const moveY = (y / (rect.height / 2)) * 4;
      
      btn.style.transform = `translate(${moveX}px, ${moveY}px)`;
    };

    const handleMouseLeave = () => {
      btn.style.transform = `translate(0px, 0px)`;
    };

    btn.addEventListener("mousemove", handleMouseMove);
    btn.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      btn.removeEventListener("mousemove", handleMouseMove);
      btn.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [prefersReduced]);

  return (
    <section className="py-20 md:py-40 relative overflow-hidden bg-bg-base">
      {/* UPGRADE 3 — Button shimmer keyframe injected inline */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>

      {/* UPGRADE 2 — Background upgrade: Spotlight effect (Max 7% opacity) */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 40% 60% at 50% 100%, rgba(10,158,245,0.07) 0%, transparent 70%)"
        }}
      />

      <Container className="relative z-10">
        <motion.div
          className="flex flex-col items-center text-center max-w-3xl mx-auto"
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 30 }}
          whileInView={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* UPGRADE 1 — Headline upgrade (Asymmetric and bold) */}
          <h2 className="mb-12 tracking-[-0.04em] leading-[1.05]">
            <span className="block text-[40px] sm:text-[56px] font-light text-[#8A8AA0]">
              Your next move
            </span>
            <span className="block text-[40px] sm:text-[56px] font-extrabold text-[#F0F0F0]">
              is a conversation.
            </span>
          </h2>

          {/* Primary CTA Button Container */}
          <div className="mb-10">
            <button
              ref={buttonRef}
              onClick={openContactModal}
              className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg font-semibold text-white shadow-[0_0_20px_rgba(10,158,245,0.2)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgba(10,158,245,0.5)] transition-[transform] duration-[400ms] ease-out"
              style={{
                background: "linear-gradient(90deg, #0A9EF5 0%, #3AB5FF 50%, #0A9EF5 100%)",
                backgroundSize: "200%",
                animation: "shimmer 3s ease-in-out infinite",
              }}
              data-cursor="pointer"
            >
              Initiate Project
              <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px] stroke-[2]" />
            </button>
          </div>

          {/* UPGRADE 4 — Trust signals upgrade */}
          <div className="flex gap-6 justify-center flex-wrap mb-6">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-[13px] h-[13px] text-[#0A9EF5]" strokeWidth={1.5} />
              <span className="text-[12px] text-[#8A8AA0] font-medium">No commitment required</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-[13px] h-[13px] text-[#0A9EF5]" strokeWidth={1.5} />
              <span className="text-[12px] text-[#8A8AA0] font-medium">Response within 24 hours</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-[13px] h-[13px] text-[#0A9EF5]" strokeWidth={1.5} />
              <span className="text-[12px] text-[#8A8AA0] font-medium">Free first consultation</span>
            </div>
          </div>

          {/* UPGRADE 5 — Urgency without pressure */}
          <p className="text-[11px] text-[#555568] font-medium tracking-[0.02em]">
            We take on 3-4 new projects per month to maintain quality.
          </p>

        </motion.div>
      </Container>
    </section>
  );
}
