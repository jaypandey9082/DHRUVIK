"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { Container, SectionEyebrow, SectionHeading } from "@/components/ui";

export function Footer() {
  return (
    <footer className="pt-16 md:pt-24 pb-12 border-t border-border-subtle relative bg-bg-base overflow-hidden">
      {/* UPGRADE 1 — Footer top accent gradient line */}
      <div 
        className="absolute top-0 left-0 w-full h-[1px]" 
        style={{ 
          background: "linear-gradient(90deg, transparent 0%, rgba(10,158,245,0.4) 30%, rgba(10,158,245,0.4) 70%, transparent 100%)" 
        }} 
      />
      
      {/* Decorative gradient bleed */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-accent/5 blur-[120px] pointer-events-none rounded-t-full" />
      
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 mb-24 relative z-10">
          <div className="md:col-span-5">
            <div className="flex items-center mb-6">
              <Image 
                src="/dhruvik-logo.webp" 
                alt="DHRUVIK - AI Systems and Digital Infrastructure" 
                width={160} 
                height={48} 
                className="h-10 md:h-12 w-auto"
              />
            </div>
            <p className="text-sm text-text-secondary leading-[1.7] max-w-[280px]">
              Architecting intelligent systems and digital infrastructure for businesses ready to scale.
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-7">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-primary mb-6">Services</h3>
            <ul className="flex flex-col gap-3">
              <li>
                {/* UPGRADE 5 — Link hover states */}
                <a href="#services" className="inline-block py-2 px-1 text-xs font-semibold text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out leading-8 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">
                  AI Automation
                </a>
              </li>
              <li>
                <a href="#services" className="inline-block py-2 px-1 text-xs font-semibold text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out leading-8 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">
                  Websites
                </a>
              </li>
              <li>
                <a href="#services" className="inline-block py-2 px-1 text-xs font-semibold text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out leading-8 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">
                  Digital Strategy
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-primary mb-6">Company</h3>
            <ul className="flex flex-col gap-3">
              <li>
                {/* UPGRADE 5 — Link hover states */}
                <a href="#why" className="inline-block py-2 px-1 text-xs font-semibold text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out leading-8 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">
                  About Us
                </a>
              </li>
              <li>
                <a href="#portfolio" className="inline-block py-2 px-1 text-xs font-semibold text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out leading-8 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">
                  Selected Work
                </a>
              </li>
              <li>
                <a href="#process" className="inline-block py-2 px-1 text-xs font-semibold text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out leading-8 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">
                  Process
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-primary mb-6">Connect</h3>
            
            <div className="flex gap-4">
              {/* UPGRADE 2 — Social icon hover state */}
              <a href="#" aria-label="LinkedIn" data-cursor="pointer" className="w-8 h-8 rounded-lg flex items-center justify-center text-[#555568] border border-transparent hover:text-[#0A9EF5] hover:bg-[rgba(10,158,245,0.06)] hover:border-[rgba(10,158,245,0.15)] transition-all duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] active:scale-95">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
              </a>
              <a href="#" aria-label="Twitter" data-cursor="pointer" className="w-8 h-8 rounded-lg flex items-center justify-center text-[#555568] border border-transparent hover:text-[#0A9EF5] hover:bg-[rgba(10,158,245,0.06)] hover:border-[rgba(10,158,245,0.15)] transition-all duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] active:scale-95">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" /></svg>
              </a>
            </div>

            {/* UPGRADE 3 — Newsletter micro-widget */}
            <div className="mt-10">
              <label className="block text-[11px] text-[#555568] uppercase tracking-widest font-semibold mb-3">
                Get updates
              </label>
              <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="your@email.com" 
                  className="w-[160px] bg-[#111118] border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-2 text-[13px] text-[#F0F0F0] placeholder:text-[#555568] placeholder-pulse outline-none focus:border-[rgba(10,158,245,0.6)] focus:shadow-[0_0_0_3px_rgba(10,158,245,0.12)] transition-all duration-200 ease-in-out"
                />
                <button type="submit" className="bg-[#0A9EF5] text-black px-3 py-2 rounded-lg text-[13px] font-bold flex-shrink-0 hover:bg-[#3AB5FF] transition-all duration-200 ease-in-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] active:scale-95" data-cursor="pointer">
                  →
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border-subtle gap-6">
          <p className="text-xs font-semibold text-[#555568] uppercase tracking-widest">
            © {new Date().getFullYear()} DHRUVIK. All rights reserved.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-6 text-xs font-semibold select-none">
            <a href="#" className="inline-block py-2 px-1 text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">Privacy Policy</a>
            <a href="#" className="inline-block py-2 px-1 text-[#8A8AA0] hover:text-[#F0F0F0] hover:underline hover:underline-offset-4 hover:decoration-[rgba(255,255,255,0.15)] transition-all duration-[150ms] ease-in-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm" data-cursor="pointer">Terms of Service</a>
            
            <div className="flex items-center gap-6 pl-0 sm:pl-2 sm:border-l sm:border-[rgba(255,255,255,0.06)]">
              <span className="flex items-center gap-1 text-[#8A8AA0]">
                Built with Intelligence
                <span className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse inline-block ml-1" />
              </span>
              
              {/* UPGRADE 4 — Bottom bar "Made in India" signal */}
              <span className="text-[11px] text-[#555568]">
                🇮🇳 Built in Mumbai
              </span>
            </div>
          </div>
        </div>
      </Container>
    </footer>
  );
}
