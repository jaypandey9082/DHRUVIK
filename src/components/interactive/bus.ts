/**
 * Tiny event bus between interactive components.
 *
 * Anything → SystemConfigurator: `requestPreselect(pain)` preselects a pain.
 * Uses a window CustomEvent ("dhruvik:preselect", detail { pain }) plus a
 * pending value, so a configurator that mounts later still picks it up.
 */
import type { PainCategory } from "@/content/configurator";

export const PRESELECT_EVENT = "dhruvik:preselect";
export const SYSTEM_SECTION_ID = "build-your-system";

export interface PreselectDetail {
  pain: PainCategory;
}

let pending: PainCategory | null = null;

export function requestPreselect(pain: PainCategory): void {
  pending = pain;
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<PreselectDetail>(PRESELECT_EVENT, { detail: { pain } }));
}

/** Returns and clears a preselect that fired before anyone listened. */
export function takePendingPreselect(): PainCategory | null {
  const p = pending;
  pending = null;
  return p;
}

export function onPreselect(cb: (pain: PainCategory) => void): () => void {
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<PreselectDetail>).detail;
    if (detail?.pain) {
      pending = null;
      cb(detail.pain);
    }
  };
  window.addEventListener(PRESELECT_EVENT, handler);
  return () => window.removeEventListener(PRESELECT_EVENT, handler);
}

/**
 * Scrolls to the configurator section (it lives on /services/whatsapp-crm-lead-systems).
 * Returns false if it is not on this page.
 */
export function scrollToSystemSection(smooth: boolean): boolean {
  return scrollToId(SYSTEM_SECTION_ID, smooth);
}

// ── Problem picker ──────────────────────────────────────────────────────
//
// TerminalHero → ProblemPicker: `solve "<text>"` opens the picker on the
// best-matching card. Same pattern: a window CustomEvent ("dhruvik:problem",
// detail { slug }) plus a pending value for a picker that mounts later.

export const PROBLEM_EVENT = "dhruvik:problem";
export const PROBLEMS_SECTION_ID = "problems";

export interface ProblemDetail {
  slug: string;
}

let pendingProblem: string | null = null;

/** Ask the problem picker to open a card (slug from src/content/problems.ts). */
export function requestProblem(slug: string): void {
  pendingProblem = slug;
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ProblemDetail>(PROBLEM_EVENT, { detail: { slug } }));
}

/** Returns and clears a problem request that fired before the picker listened. */
export function takePendingProblem(): string | null {
  const p = pendingProblem;
  pendingProblem = null;
  return p;
}

export function onProblem(cb: (slug: string) => void): () => void {
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<ProblemDetail>).detail;
    if (detail?.slug) {
      pendingProblem = null;
      cb(detail.slug);
    }
  };
  window.addEventListener(PROBLEM_EVENT, handler);
  return () => window.removeEventListener(PROBLEM_EVENT, handler);
}

/** Scrolls to an element by id. Returns false if it is not on this page. */
export function scrollToId(id: string, smooth: boolean): boolean {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  return true;
}

/** Scrolls to the problem picker section. Returns false if it is not on this page. */
export function scrollToProblems(smooth: boolean): boolean {
  return scrollToId(PROBLEMS_SECTION_ID, smooth);
}
