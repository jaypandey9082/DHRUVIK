"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
// Demos load only when the section nears the viewport, so their code (and the zod schema
// behind the WhatsApp demo) stays out of the first page load.
const demoLoading = () => <div className="min-h-[520px]" aria-hidden="true" />;
const WhatsAppDemo = dynamic(
  () => import("@/components/interactive/WhatsAppDemo").then((m) => m.WhatsAppDemo),
  { ssr: false, loading: demoLoading },
);
const InvoiceDemo = dynamic(
  () => import("@/components/interactive/InvoiceDemo").then((m) => m.InvoiceDemo),
  { ssr: false, loading: demoLoading },
);
const AskDocsDemo = dynamic(
  () => import("@/components/interactive/AskDocsDemo").then((m) => m.AskDocsDemo),
  { ssr: false, loading: demoLoading },
);
import { aiInAction } from "@/content/site";
import { cn } from "@/lib/utils";
import { Eyebrow } from "@/components/ui/Pill";

type TabId = (typeof aiInAction.tabs)[number]["id"];

function Demo({ id }: { id: TabId }) {
  if (id === "invoice") return <InvoiceDemo />;
  if (id === "docs") return <AskDocsDemo />;
  return <WhatsAppDemo />;
}

/**
 * "AI in action": three scripted demos behind accessible tabs.
 * Light-themed, so the section has its own opaque cream background and fixed
 * ink colours (it does not follow the stage flip). Only the active demo is
 * mounted, so the others cost nothing until picked.
 */
export function FlowDemo() {
  const uid = useId();
  const tabs = aiInAction.tabs;
  const [active, setActive] = useState<TabId>(tabs[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = tabs.findIndex((t) => t.id === active);
  const current = tabs[activeIndex];

  const sectionRef = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  const tabId = (id: TabId) => `${uid}-tab-${id}`;
  const panelId = `${uid}-panel`;

  const focusTab = (i: number) => {
    const next = (i + tabs.length) % tabs.length;
    setActive(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowRight":
      case "ArrowDown":
        e.preventDefault();
        focusTab(activeIndex + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        e.preventDefault();
        focusTab(activeIndex - 1);
        break;
      case "Home":
        e.preventDefault();
        focusTab(0);
        break;
      case "End":
        e.preventDefault();
        focusTab(tabs.length - 1);
        break;
    }
  };

  return (
    <section ref={sectionRef}
      id="ai-in-action"
      aria-labelledby="flow-demo-title"
      data-tone="light"
      className="relative z-[1] bg-cream py-20 text-ink sm:py-28"
    >
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <div className="mb-10 flex max-w-[640px] flex-col gap-4">
          <Eyebrow className="text-muted">{aiInAction.eyebrow}</Eyebrow>
          <h2
            id="flow-demo-title"
            className="text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-ink"
          >
            {aiInAction.title}
          </h2>
          <p className="text-[17px] leading-relaxed text-muted">{aiInAction.intro}</p>
        </div>

        <div
          role="tablist"
          aria-label="AI demos"
          onKeyDown={onKeyDown}
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {tabs.map((t, i) => {
            const selected = t.id === active;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={tabId(t.id)}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(t.id)}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 text-[14.5px] font-medium transition-colors",
                  selected
                    ? "border-ink bg-ink text-cream"
                    : "border-[rgba(20,20,20,0.12)] bg-white/60 text-ink-2 hover:border-ink/40",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={tabId(active)}
          tabIndex={0}
          className="mt-6 rounded-[var(--radius-card)] outline-offset-4"
        >
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[60ch] text-[16px] leading-relaxed text-muted">{current.blurb}</p>
            <Link
              href={current.service}
              className="group inline-flex shrink-0 items-center gap-1.5 text-[14px] font-medium text-ink"
            >
              How we build this
              <ArrowRight
                aria-hidden="true"
                className="size-4 text-orange-deep transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
          {near ? <Demo key={active} id={active} /> : demoLoading()}
        </div>
      </div>
    </section>
  );
}
