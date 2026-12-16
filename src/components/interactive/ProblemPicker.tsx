"use client";

import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle, Sparkles } from "lucide-react";
import { setSystem } from "@/lib/story";
import { cn } from "@/lib/utils";
import {
  FUNCTIONS,
  PILLARS,
  PROBLEM_BY_SLUG,
  nodesFor,
  problemsFor,
  type BusinessFunction,
  type Problem,
} from "@/content/problems";
import { onProblem, takePendingProblem } from "./bus";
import { whatsappLink } from "./constants";
import { prefersReducedMotion } from "./useReducedMotion";

const ESTIMATOR_HREF = "/services/whatsapp-crm-lead-systems#build-your-system";

function sendMeThis(p: Problem): string {
  return whatsappLink(
    `Hi DHRUVIK, this one sounds like us: "${p.problem}". Your site suggests: ${p.name}. Can we talk about it?`,
  );
}

export interface ProblemPickerProps {
  /** Render the built-in eyebrow + heading. Off by default: the section renders its own. */
  withHeading?: boolean;
  className?: string;
}

/**
 * "Where is the time going?": business function tabs → problem cards →
 * the system we would build. Selecting a card lights up its nodes in the 3D
 * network while the picker is on screen. Place it inside `section#problems`.
 * Opens on a card from `?problem=<slug>` or `requestProblem(slug)` (bus).
 */
export function ProblemPicker({ withHeading = false, className }: ProblemPickerProps) {
  const [fn, setFn] = useState<BusinessFunction>(FUNCTIONS[0].id);
  const [selected, setSelected] = useState<string | null>(problemsFor(FUNCTIONS[0].id)[0].slug);
  const [announce, setAnnounce] = useState("");
  const [inView, setInView] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<BusinessFunction, HTMLButtonElement | null>>>({});
  const detailRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const tabId = (id: BusinessFunction) => `${uid}-tab-${id}`;
  const panelId = `${uid}-panel`;
  const detailId = `${uid}-detail`;

  const cards = problemsFor(fn);
  const current = selected ? PROBLEM_BY_SLUG[selected] : null;
  const active = current && current.function === fn ? current : null;

  // Keep the active tab visible inside its own scroller (never scrolls the page).
  useEffect(() => {
    const list = tablistRef.current;
    const tab = tabRefs.current[fn];
    if (!list || !tab) return;
    const left = tab.offsetLeft - list.offsetLeft;
    const right = left + tab.offsetWidth;
    if (left < list.scrollLeft) list.scrollLeft = Math.max(0, left - 16);
    else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth + 16;
  }, [fn]);

  // Light up the 3D network only while the picker is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "-15% 0px -15% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const activeSlug = active?.slug ?? null;
  useEffect(() => {
    if (!inView) {
      setSystem(null, []);
      return;
    }
    const p = activeSlug ? PROBLEM_BY_SLUG[activeSlug] : null;
    setSystem(fn, p ? p.nodes : nodesFor(fn));
  }, [inView, fn, activeSlug]);

  useEffect(() => () => setSystem(null, []), []);

  // Open a card from the terminal, the URL (?problem=) or a request made before mount.
  const open = useEffectEvent((slug: string, source: "terminal" | "link") => {
    const p = PROBLEM_BY_SLUG[slug];
    if (!p) return;
    setFn(p.function);
    setSelected(p.slug);
    setAnnounce(`${source === "terminal" ? "From the terminal" : "Opened"}: ${p.problem}. ${p.name}.`);
  });

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("problem");
      if (fromUrl && PROBLEM_BY_SLUG[fromUrl]) {
        open(fromUrl, "link");
        params.delete("problem");
        const qs = params.toString();
        window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
      }
      const pending = takePendingProblem();
      if (pending) open(pending, "terminal");
    });
    const off = onProblem((slug) => open(slug, "terminal"));
    return () => {
      cancelAnimationFrame(raf);
      off();
    };
  }, []);

  const pickTab = (id: BusinessFunction, focus = false) => {
    if (id !== fn) {
      setFn(id);
      setSelected(null);
      setAnnounce("");
    }
    if (focus) tabRefs.current[id]?.focus();
  };

  const onTabKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const i = FUNCTIONS.findIndex((f) => f.id === fn);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % FUNCTIONS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + FUNCTIONS.length) % FUNCTIONS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = FUNCTIONS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    pickTab(FUNCTIONS[next].id, true);
  };

  const pickCard = (p: Problem) => {
    setSelected(p.slug);
    setAnnounce(`${p.name}. Typical timeline ${p.timeline}.`);
    // On small screens the detail sits under the grid: bring it into view.
    requestAnimationFrame(() => {
      const el = detailRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top > window.innerHeight - 120) {
        el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "nearest" });
      }
    });
  };

  return (
    <div ref={rootRef} className={cn("min-w-0 text-[var(--ink)]", className)}>
      {withHeading && (
        <div className="mb-8 max-w-2xl">
          <p className="flex items-center gap-2 font-[family-name:var(--font-geist-mono)] text-[12px] tracking-[0.14em] text-[var(--muted)] uppercase">
            <span className="size-1.5 rounded-full bg-[var(--orange)]" aria-hidden="true" />
            Find your problem
          </p>
          <h2 className="mt-3 text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.05] font-semibold tracking-[-0.035em] text-balance">
            Where is the time going?
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[var(--muted)] sm:text-[17px]">
            Pick the part of the business, then the problem that sounds like yours. You see the system we would build
            and how long it usually takes.
          </p>
        </div>
      )}

      {/* Tabs */}
      <div
        ref={tablistRef}
        role="tablist"
        aria-label="Part of the business"
        className="relative flex gap-2 overflow-x-auto pt-1 pb-2 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {FUNCTIONS.map((f) => {
          const selectedTab = f.id === fn;
          return (
            <button
              key={f.id}
              ref={(el) => {
                tabRefs.current[f.id] = el;
              }}
              id={tabId(f.id)}
              type="button"
              role="tab"
              aria-selected={selectedTab}
              aria-controls={panelId}
              tabIndex={selectedTab ? 0 : -1}
              onClick={() => pickTab(f.id)}
              onKeyDown={onTabKey}
              className={cn(
                "min-h-10 shrink-0 rounded-full border px-4 text-[14px] font-medium whitespace-nowrap transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]",
                selectedTab
                  ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--cream)]"
                  : "border-[var(--line)] bg-white/70 text-[var(--ink)] hover:border-[var(--ink)]/30",
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Panel */}
      <div id={panelId} role="tabpanel" aria-labelledby={tabId(fn)} className="mt-4">
        <ul className="grid gap-3 sm:grid-cols-2" aria-label="Problems">
          {cards.map((p) => {
            const on = p.slug === active?.slug;
            return (
              <li key={p.slug} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={on}
                  aria-controls={detailId}
                  onClick={() => pickCard(p)}
                  className={cn(
                    "group flex h-full w-full flex-col items-start gap-2 rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow,translate] duration-200 sm:p-5",
                    "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--orange)]",
                    "motion-reduce:transition-none",
                    on
                      ? "border-[var(--ink)] bg-white shadow-[0_10px_30px_-18px_rgba(20,20,20,0.45)]"
                      : "border-[var(--line)] bg-white/85 hover:-translate-y-0.5 hover:border-[var(--ink)]/25 motion-reduce:hover:translate-y-0",
                  )}
                >
                  <span className="text-[16px] leading-snug font-semibold tracking-[-0.01em] text-balance">
                    &ldquo;{p.problem}&rdquo;
                  </span>
                  <span className="mt-auto flex items-center gap-1.5 font-[family-name:var(--font-geist-mono)] text-[12px] text-[var(--muted)]">
                    <span
                      aria-hidden="true"
                      className={cn("size-1.5 shrink-0 rounded-full", on ? "bg-[var(--orange)]" : "bg-[var(--ink)]/25")}
                    />
                    {p.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div ref={detailRef} id={detailId} className="mt-4 scroll-mb-6">
          {active ? <Detail key={active.slug} p={active} /> : <Placeholder count={cards.length} />}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announce}
      </p>
    </div>
  );
}

// ── Detail ──────────────────────────────────────────────────────────────

function Placeholder({ count }: { count: number }) {
  return (
    <div className="grid min-h-[220px] place-items-center rounded-2xl border border-dashed border-[var(--ink)]/15 bg-[var(--cream-2)]/60 p-6 text-center">
      <p className="max-w-[34ch] text-[15px] leading-relaxed text-[var(--muted)]">
        Pick one of the {count} problems above to see the system we would build for it.
      </p>
    </div>
  );
}

function Detail({ p }: { p: Problem }) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_1px_2px_rgba(20,20,20,0.04)] transition-[opacity,translate] duration-300 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ink)] px-2.5 py-1 font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.08em] text-[var(--cream)] uppercase">
          <span className="size-1.5 rounded-full bg-[var(--orange)]" aria-hidden="true" />
          {PILLARS[p.pillar].label}
        </span>
        {p.builtBefore ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--ink)]/15 bg-[var(--cream-2)] px-2.5 py-1 text-[12px] font-medium text-[var(--ink)]">
            <Check className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
            Built before
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--ink)]/20 px-2.5 py-1 text-[12px] font-medium text-[var(--ink-2)]">
            <Sparkles className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            New to us, same method
          </span>
        )}
      </div>

      <h3 id={headingId} className="mt-4 text-[22px] leading-tight font-semibold tracking-[-0.02em] sm:text-[24px]">
        {p.name}
      </h3>
      <p className="mt-2 text-[15.5px] leading-relaxed text-[var(--ink-2)]">{p.solution}</p>

      <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-8">
        <div className="min-w-0">
          <p className="font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.12em] text-[var(--muted)] uppercase">
            What you get
          </p>
          <ul className="mt-2 space-y-1.5 text-[14.5px] leading-snug">
            {p.deliverables.map((d) => (
              <li key={d} className="flex gap-2">
                <span className="mt-[0.5em] size-1.5 shrink-0 rounded-full bg-[var(--orange)]" aria-hidden="true" />
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.12em] text-[var(--muted)] uppercase">
            Typical timeline
          </p>
          <p className="mt-2 text-[20px] font-semibold tracking-[-0.02em] tabular-nums">{p.timeline}</p>
        </div>
      </div>

      <p className="mt-5 border-t border-[var(--line)] pt-4 text-[13px] text-[var(--muted)]">
        Estimate. We confirm scope after the free audit.
      </p>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={sendMeThis(p)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 text-[14.5px] font-medium text-[var(--cream)] transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--orange)]"
        >
          <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
          Send me this
          <span className="sr-only"> (opens WhatsApp in a new tab)</span>
        </a>
        <Link
          href={`/audit?problem=${p.slug}`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--ink)]/20 px-5 text-[14.5px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]/50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--orange)]"
        >
          Book the free AI audit
          <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
        {p.slug === "leads-go-cold" && (
          <Link
            href={ESTIMATOR_HREF}
            className="font-medium text-[var(--ink)] underline decoration-[var(--orange)] decoration-2 underline-offset-4 hover:decoration-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
          >
            Estimate hours saved →
          </Link>
        )}
        <Link
          href={`/services/${p.service}`}
          className="text-[var(--muted)] underline decoration-[var(--ink)]/20 underline-offset-4 hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
        >
          More on this service
        </Link>
      </div>
    </section>
  );
}
