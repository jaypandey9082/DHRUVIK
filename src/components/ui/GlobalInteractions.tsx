"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { openContactModal } from "@/components/sections/ContactModal";

export function GlobalInteractions() {
  const [progress, setProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(true);
  const [showHint, setShowHint] = useState(true);

  // Detail 5: Page load progress indicator
  useEffect(() => {
    let timer: NodeJS.Timeout;
    
    // Simulate loading progress
    setProgress(10);
    
    const incrementProgress = () => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 15;
      });
      timer = setTimeout(incrementProgress, 200);
    };
    
    timer = setTimeout(incrementProgress, 100);

    const finishLoading = () => {
      setProgress(100);
      setTimeout(() => setShowProgress(false), 500);
    };

    // Assuming the page is fully loaded when window.onload fires or readyState is complete
    if (document.readyState === "complete") {
      finishLoading();
    } else {
      window.addEventListener("load", finishLoading);
    }

    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", finishLoading);
    };
  }, []);

  // Detail 6: Keyboard shortcut hint timer
  useEffect(() => {
    const hintTimer = setTimeout(() => {
      setShowHint(false);
    }, 5000);
    return () => clearTimeout(hintTimer);
  }, []);

  // Detail 6: Global keydown listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (e.key === "/") {
        e.preventDefault();
        // Focus the first CTA button (primary variant)
        const primaryButton = document.querySelector('button.bg-accent') as HTMLButtonElement;
        if (primaryButton) {
          primaryButton.focus();
        } else {
          // Fallback to scrolling to CTA section
          document.getElementById("cta")?.scrollIntoView({ behavior: "smooth" });
        }
      } else if (e.key === "k" || e.key === "K") {
        e.preventDefault();
        openContactModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <>
      {/* Top Progress Bar */}
      <AnimatePresence>
        {showProgress && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed top-0 left-0 h-[2px] bg-[#0A9EF5] z-[9999]"
            style={{ width: `${progress}%`, transition: "width 0.2s ease" }}
          />
        )}
      </AnimatePresence>

      {/* Keyboard Shortcut Hint */}
      <AnimatePresence>
        {showHint && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5 }}
            className="fixed bottom-4 right-4 z-[9998] text-[11px] text-[#333344] font-medium tracking-wide"
          >
            Press <kbd className="px-1 py-0.5 rounded border border-[#333344] bg-[#080808]">/</kbd> to get started
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
