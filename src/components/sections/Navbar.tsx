"use client";

import { useState, useEffect } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { Container, Button } from "@/components/ui";
import { openContactModal } from "./ContactModal";

const NAV_LINKS = [
  { href: "#services", label: "Systems" },
  { href: "#process", label: "Our Process" },
  { href: "#portfolio", label: "Portfolio" },
  { href: "#why", label: "About" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const prefersReduced = useReducedMotion();

  // UPGRADE 1 — Scroll-aware intelligence
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // check on mount
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className="fixed top-0 left-0 w-full z-50"
      style={{
        backgroundColor: scrolled ? "rgba(8,8,8,0.95)" : "rgba(8,8,8,0.7)",
        backdropFilter: `blur(${scrolled ? "24px" : "12px"})`,
        WebkitBackdropFilter: `blur(${scrolled ? "24px" : "12px"})`,
        borderBottom: `1px solid rgba(255,255,255,${scrolled ? 0.08 : 0.04})`,
        transition: "all 0.4s ease",
      }}
    >
      {/* Accent gradient line — the Vercel touch */}
      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[rgba(10,158,245,0.3)] to-transparent" />
      {/* UPGRADE: Detail 1 — Vercel-style navbar gradient accent */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-[1px]"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(10,158,245,0.5) 20%, rgba(10,158,245,0.5) 80%, transparent 100%)",
          marginBottom: "-1px"
        }}
      />
      <Container className="flex items-center justify-between h-20">
        {/* UPGRADE 3 — Logo hover micro-interaction */}
        <a
          href="#"
          className="flex items-center transition-transform duration-200 ease-out hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm"
          data-cursor="pointer"
          tabIndex={0}
        >
          <Image
            src="/dhruvik-logo.webp"
            alt="DHRUVIK - AI Systems and Digital Infrastructure"
            width={200}
            height={60}
            priority={true}
            fetchPriority="high"
            className="h-10 md:h-12 w-auto"
          />
        </a>

        {/* UPGRADE 2 — Active link indicator with layoutId */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-sm font-semibold text-text-tertiary hover:text-text-primary transition-colors duration-[150ms] ease-in-out py-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm"
              data-cursor="pointer"
              onMouseEnter={() => setHoveredLink(link.href)}
              onMouseLeave={() => setHoveredLink(null)}
              onFocus={() => setHoveredLink(link.href)}
              onBlur={() => setHoveredLink(null)}
            >
              {link.label}
              {hoveredLink === link.href && (
                <motion.span
                  layoutId="nav-indicator"
                  className="absolute -bottom-1 left-1/2 w-[5px] h-[5px] rounded-full bg-[#0A9EF5]"
                  style={{ x: "-50%" }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </a>
          ))}
        </nav>

        {/* UPGRADE 4 & 5 — CTA button + keyboard navigation */}
        <div className="hidden md:flex items-center gap-4">
          <Button
            variant="ghost"
            className="text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgba(10,158,245,0.5)]"
            onClick={openContactModal}
          >
            Contact
          </Button>
          <Button
            variant="primary"
            onClick={openContactModal}
            className="group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgba(10,158,245,0.5)]"
          >
            Start a Project
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-[3px] stroke-[1.5]" />
          </Button>
        </div>

        <button
          className="md:hidden w-10 h-10 rounded-md bg-transparent flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.04)] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] p-1"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          data-cursor="pointer"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </Container>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            className="md:hidden border-b border-border-subtle bg-bg-elevated overflow-hidden"
          >
            <div className="flex flex-col px-6 py-8 gap-6">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-bold text-text-primary py-3 px-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[rgba(10,158,245,0.5)] rounded-sm"
                  data-cursor="pointer"
                >
                  {link.label}
                </a>
              ))}
              <div className="w-full h-px bg-border-subtle my-2" />
              <Button
                variant="primary"
                className="w-full"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openContactModal();
                }}
              >
                Start a Project
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
