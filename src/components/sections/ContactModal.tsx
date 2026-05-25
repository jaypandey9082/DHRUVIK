"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

// Event emitter function for RSC compatibility
export const openContactModal = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("openContactModal"));
  }
};

export function ContactModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formFields, setFormFields] = useState({ name: "", email: "", message: "", company: "" });
  const [formErrors, setFormErrors] = useState({ name: "", email: "", message: "" });
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener("openContactModal", handleOpen);
    return () => window.removeEventListener("openContactModal", handleOpen);
  }, []);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormFields((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const submitContactForm = (e: React.FormEvent) => {
    e.preventDefault();
    let hasErrors = false;
    const errors = { name: "", email: "", message: "" };

    if (!formFields.name.trim()) {
      errors.name = "Name is required";
      hasErrors = true;
    }
    if (!formFields.email.trim()) {
      errors.email = "Email is required";
      hasErrors = true;
    } else if (!/\S+@\S+\.\S+/.test(formFields.email)) {
      errors.email = "Invalid email address";
      hasErrors = true;
    }
    if (!formFields.message.trim()) {
      errors.message = "Message is required";
      hasErrors = true;
    }

    if (hasErrors) {
      setFormErrors(errors);
      return;
    }

    setFormSubmitted(true);
    localStorage.setItem("dhruvik_contact_submission", JSON.stringify(formFields));
    setTimeout(() => {
      setFormSubmitted(false);
      setFormFields({ name: "", email: "", message: "", company: "" });
      setIsOpen(false);
    }, 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-bg-base/80 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-lg bg-bg-surface border border-border-medium rounded-2xl shadow-2xl relative z-10 overflow-hidden"
          >
            <div className="flex items-center justify-between p-6 border-b border-border-subtle">
              <h3 className="text-xl font-bold text-text-primary tracking-tight">Initiate Project</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg bg-transparent flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-[rgba(255,255,255,0.04)] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[rgba(10,158,245,0.5)] p-1"
                aria-label="Close modal"
                data-cursor="pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 relative">
              <AnimatePresence mode="wait">
                {formSubmitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mb-6">
                      <Check className="w-8 h-8 text-accent" />
                    </div>
                    <h4 className="text-2xl font-bold text-text-primary mb-2">Request Received</h4>
                    <p className="text-text-secondary max-w-[280px]">
                      Our engineering team will review your requirements and reach out within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={submitContactForm}
                    className="flex flex-col gap-5"
                  >
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="name" className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Name *</label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formFields.name}
                          onChange={handleFormChange}
                          className={`w-full bg-bg-base border ${formErrors.name ? "border-red-500/50 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.12)]" : "border-border-subtle focus:border-[rgba(10,158,245,0.6)] focus:shadow-[0_0_0_3px_rgba(10,158,245,0.12)]"} rounded-lg px-4 py-3 text-sm text-text-primary outline-none transition-all duration-200 ease-in-out placeholder-pulse`}
                          placeholder="Jane Doe"
                        />
                        {formErrors.name && <span className="text-[10px] text-red-400 mt-1 block">{formErrors.name}</span>}
                      </div>
                      <div>
                        <label htmlFor="company" className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Company</label>
                        <input
                          type="text"
                          id="company"
                          name="company"
                          value={formFields.company}
                          onChange={handleFormChange}
                          className="w-full bg-bg-base border border-border-subtle focus:border-[rgba(10,158,245,0.6)] focus:shadow-[0_0_0_3px_rgba(10,158,245,0.12)] rounded-lg px-4 py-3 text-sm text-text-primary outline-none transition-all duration-200 ease-in-out placeholder-pulse"
                          placeholder="Acme Corp"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Email *</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formFields.email}
                        onChange={handleFormChange}
                        className={`w-full bg-bg-base border ${formErrors.email ? "border-red-500/50 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.12)]" : "border-border-subtle focus:border-[rgba(10,158,245,0.6)] focus:shadow-[0_0_0_3px_rgba(10,158,245,0.12)]"} rounded-lg px-4 py-3 text-sm text-text-primary outline-none transition-all duration-200 ease-in-out placeholder-pulse`}
                        placeholder="jane@acmecorp.com"
                      />
                      {formErrors.email && <span className="text-[10px] text-red-400 mt-1 block">{formErrors.email}</span>}
                    </div>
                    <div>
                      <label htmlFor="message" className="block text-xs font-semibold text-text-secondary uppercase tracking-widest mb-2">Project Details *</label>
                      <textarea
                        id="message"
                        name="message"
                        value={formFields.message}
                        onChange={handleFormChange}
                        rows={4}
                        className={`w-full bg-bg-base border ${formErrors.message ? "border-red-500/50 focus:border-red-500 focus:shadow-[0_0_0_3px_rgba(239,68,68,0.12)]" : "border-border-subtle focus:border-[rgba(10,158,245,0.6)] focus:shadow-[0_0_0_3px_rgba(10,158,245,0.12)]"} rounded-lg px-4 py-3 text-sm text-text-primary outline-none transition-all duration-200 ease-in-out resize-none placeholder-pulse`}
                        placeholder="Tell us about your infrastructure goals..."
                      />
                      {formErrors.message && <span className="text-[10px] text-red-400 mt-1 block">{formErrors.message}</span>}
                    </div>
                    <Button type="submit" variant="primary" className="w-full mt-2">
                      Submit Request
                    </Button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
