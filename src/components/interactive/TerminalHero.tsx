"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { PROBLEMS_SECTION_ID, requestProblem, scrollToId } from "./bus";
import { TerminalFrame } from "./TerminalFrame";
import { whatsappLink } from "./constants";
import { prefersReducedMotion } from "./useReducedMotion";

const WHATSAPP_URL = whatsappLink(
  "Hi DHRUVIK, I found you on your website and want to talk about a system for my business.",
);

type LineKind = "cmd" | "ok" | "out" | "arrow" | "muted" | "hint" | "accent";
interface Line {
  id: number;
  kind: LineKind;
  text: string;
}
interface Typing {
  text: string;
  shown: number;
}

let lineSeq = 0;
const mk = (kind: LineKind, text: string): Line => ({ id: ++lineSeq, kind, text });

const BOOT_CMD = 'dhruvik solve "too much manual work"';
const BOOT_AFTER: [LineKind, string][] = [
  ["ok", "automate   ✓ build   ✓ create"],
  ["muted", "Type a command or tap one below. Try: help"],
];
const BANNER = "DHRUVIK · AI studio, Mumbai";
const bootLines = (): Line[] => [
  mk("muted", BANNER),
  mk("cmd", BOOT_CMD),
  ...BOOT_AFTER.map(([k, t]) => mk(k, t)),
];

const COMMANDS = [
  "help", "solve", "automate", "build", "create", "work", "services", "audit", "whatsapp", "about", "clear",
];

const CHIPS = ['solve "leads go cold"', "automate", "build", "create", "audit", "whatsapp"];

const HELP: [LineKind, string][] = [
  ["out", 'solve "<problem>"   find the system for a problem'],
  ["out", "automate            agents, automations, WhatsApp + CRM"],
  ["out", "build               apps, internal tools, websites"],
  ["out", "create              AI videos, avatars, product visuals"],
  ["out", "services            every service, by pillar"],
  ["out", "work                see projects we've shipped"],
  ["out", "audit               book a free AI audit"],
  ["out", "whatsapp            message us on WhatsApp"],
  ["out", "about               who we are"],
  ["out", "clear               clear the screen"],
  ["muted", 'Try: solve "invoices" or solve "same questions"'],
];

const PILLAR_INFO: Record<"automate" | "build" | "create", string> = {
  automate: "AI automation, AI agents and WhatsApp + CRM lead systems",
  build: "apps, MVPs, RAG systems, internal tools, dashboards and websites",
  create: "AI videos, avatars, ad creatives and product visuals",
};

const SERVICES: [pillar: string, slug: string][] = [
  ["automate", "ai-automation"],
  ["automate", "ai-agents-chatbots"],
  ["automate", "whatsapp-crm-lead-systems"],
  ["build", "app-development"],
  ["build", "rag-knowledge-systems"],
  ["build", "internal-tools-dashboards"],
  ["build", "website-development"],
  ["create", "ai-video-production"],
  ["create", "ai-avatars-product-visuals"],
];

const MAX_LINES = 80;

// ── Session (shared by the hero view and the floating view) ─────────────

export interface TerminalHeroProps {
  className?: string;
}

/**
 * Hero terminal. Types a short boot sequence (skippable, static under reduced
 * motion), then takes real commands. Press "/" anywhere to focus it, or to
 * open a small floating terminal when the hero is off-screen.
 */
export function TerminalHero({ className }: TerminalHeroProps) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([]);
  const [typing, setTyping] = useState<Typing | null>(null);
  const [booted, setBooted] = useState(false);
  const [floating, setFloating] = useState(false);

  const bootedRef = useRef(false);
  const timers = useRef<number[]>([]);
  const history = useRef<string[]>([]);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroInput = useRef<HTMLInputElement>(null);
  const floatInput = useRef<HTMLInputElement>(null);
  const heroVisible = useRef(true);
  const restoreFocus = useRef<HTMLElement | null>(null);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const push = (...add: Line[]) => setLines((prev) => [...prev, ...add].slice(-MAX_LINES));

  const finishBoot = () => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setTyping(null);
    setLines(bootLines());
    setBooted(true);
  };

  const startBoot = useEffectEvent(() => {
    if (prefersReducedMotion()) {
      finishBoot();
      return;
    }
    let t = 150;
    later(() => push(mk("muted", BANNER)), t);
    t += 250;
    for (let i = 1; i <= BOOT_CMD.length; i++) {
      const shown = i;
      later(() => setTyping({ text: BOOT_CMD, shown }), t);
      t += 26;
    }
    t += 220;
    later(() => {
      setTyping(null);
      push(mk("cmd", BOOT_CMD));
    }, t);
    BOOT_AFTER.forEach(([kind, text], i) => {
      t += i === 0 ? 420 : 300;
      later(() => push(mk(kind, text)), t);
    });
    later(() => {
      bootedRef.current = true;
      setBooted(true);
    }, t);
  });

  // Boot once on mount. State is set from timer callbacks only.
  useEffect(() => {
    const raf = requestAnimationFrame(() => startBoot());
    const pending = timers.current;
    return () => {
      cancelAnimationFrame(raf);
      pending.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  // Track whether the hero terminal is on screen (for the "/" shortcut).
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      heroVisible.current = entry.isIntersecting && entry.intersectionRatio > 0.35;
    }, { threshold: [0, 0.35, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const openFloating = () => {
    restoreFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setFloating(true);
  };

  const closeFloating = () => {
    setFloating(false);
    const el = restoreFocus.current;
    restoreFocus.current = null;
    if (el && document.contains(el)) el.focus();
  };

  const onSlash = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault();
    finishBoot();
    if (heroVisible.current && !floating) heroInput.current?.focus();
    else if (floating) floatInput.current?.focus();
    else openFloating();
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onSlash(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Focus the floating input when it opens.
  useEffect(() => {
    if (floating) floatInput.current?.focus();
  }, [floating]);

  // Clear any pending action timers on unmount.
  useEffect(() => {
    const list = timers;
    return () => list.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const recall = (dir: -1 | 1, current: string, index: number | null): { value: string; index: number | null } => {
    const h = history.current;
    if (h.length === 0) return { value: current, index };
    const next = Math.max(0, Math.min(h.length, (index ?? h.length) + dir));
    return { value: next === h.length ? "" : h[next], index: next };
  };

  /** Scroll to a section on this page, or go to the home page anchor. */
  const goTo = (id: string, query = "") => {
    const reduced = prefersReducedMotion();
    later(() => {
      if (floating) closeFloating();
      if (query || !scrollToId(id, !reduced)) router.push(`/${query}#${id}`);
    }, reduced ? 0 : 450);
  };

  const goSolve = async (arg: string) => {
    const cleaned = arg.replace(/^["'“”‘’]+|["'“”‘’]+$/g, "").trim();
    if (!cleaned) {
      push(
        mk("hint", 'Tell me the problem, e.g. solve "leads go cold"'),
        mk("muted", 'Or try: solve "invoices", solve "same questions", solve "product photos"'),
      );
      return;
    }
    // Loaded on demand so the problem list stays out of the hero bundle.
    const { matchProblem, PILLARS } = await import("@/content/problems");
    const p = matchProblem(cleaned);
    if (!p) {
      push(
        mk("hint", `No close match for "${cleaned}". Opening the full list of problems…`),
      );
      goTo(PROBLEMS_SECTION_ID);
      return;
    }
    push(
      mk("ok", `matched: ${p.problem.toLowerCase()}`),
      mk("out", `  ${p.name} · ${PILLARS[p.pillar].label.toLowerCase()} · ${p.timeline}`),
      mk("arrow", "opening it in the problem picker…"),
    );
    requestProblem(p.slug);
    if (document.getElementById(PROBLEMS_SECTION_ID)) goTo(PROBLEMS_SECTION_ID);
    else goTo(PROBLEMS_SECTION_ID, `?problem=${p.slug}`);
  };

  const goPillar = (pillar: keyof typeof PILLAR_INFO) => {
    push(mk("out", PILLAR_INFO[pillar]), mk("arrow", `opening #${pillar}`));
    goTo(pillar);
  };

  const run = (raw: string) => {
    finishBoot();
    const input = raw.trim();
    if (!input) return;
    history.current = [...history.current.filter((h) => h !== input), input].slice(-30);
    const echo = mk("cmd", input);
    const lower = input.toLowerCase().replace(/\s+/g, " ");
    const [cmd, ...rest] = lower.split(" ");
    const arg = input.slice(input.indexOf(" ") + 1);

    if (cmd === "clear" || cmd === "cls") {
      setLines([]);
      return;
    }
    push(echo);

    if (lower === "sudo hire dhruvik") {
      push(
        mk("accent", "[sudo] permission granted."),
        mk("out", "No root access needed. Type audit and pick a time."),
      );
      return;
    }
    if (cmd === "sudo") {
      push(mk("hint", "Nice try. No sudo here. Try: sudo hire dhruvik"));
      return;
    }

    switch (cmd) {
      case "help":
      case "?":
      case "ls":
        push(...HELP.map(([k, t]) => mk(k, t)));
        return;
      case "solve":
        void goSolve(rest.length ? arg : "");
        return;
      case "automate":
      case "build":
      case "create":
        goPillar(cmd);
        return;
      case "work":
        push(mk("arrow", "opening /work"));
        if (floating) closeFloating();
        router.push("/work");
        return;
      case "audit":
        push(mk("arrow", "opening /audit"));
        if (floating) closeFloating();
        router.push("/audit");
        return;
      case "services": {
        const want = rest.join("-");
        const hit = want ? SERVICES.find(([, slug]) => slug.startsWith(want) || slug.includes(want)) : undefined;
        if (hit) {
          push(mk("arrow", `opening /services/${hit[1]}`));
          if (floating) closeFloating();
          router.push(`/services/${hit[1]}`);
          return;
        }
        let last = "";
        for (const [pillar, slug] of SERVICES) {
          if (pillar !== last) push(mk("accent", pillar));
          last = pillar;
          push(mk("out", `  /services/${slug}`));
        }
        push(mk("muted", "Type services <name> to open one, e.g. services app"));
        return;
      }
      case "whatsapp":
      case "wa":
        push(mk("arrow", "opening WhatsApp in a new tab"));
        window.open(WHATSAPP_URL, "_blank", "noopener,noreferrer");
        return;
      case "about":
        push(
          mk("out", "DHRUVIK is an AI studio. We automate repeat work, build apps,"),
          mk("out", "tools and websites, and create AI videos and visuals."),
          mk("out", "Mumbai based. Working with Indian SMBs and clients abroad since 2024."),
          mk("muted", "Founder: Jay Pandey, AI engineer."),
        );
        return;
      case "star":
        push(mk("accent", "Dhruv = the pole star. Everything else turns around it."));
        return;
      case "hi":
      case "hello":
      case "hey":
        push(mk("out", "Hi. Tell me where the time goes: solve \"<problem>\""));
        return;
      default:
        push(mk("hint", `command not found: ${cmd}. Type help to see what works.`));
    }
  };

  const shared = { lines, typing, booted, onRun: run, onSkip: finishBoot, recall };

  return (
    <div ref={heroRef} className={className}>
      <TerminalView {...shared} variant="hero" inputRef={heroInput} live={!floating} />
      {floating &&
        createPortal(
          <div
            role="dialog"
            aria-modal="false"
            aria-label="Command terminal"
            className="fixed inset-x-3 bottom-3 z-[70] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[420px]"
          >
            <TerminalView {...shared} variant="floating" inputRef={floatInput} live onClose={closeFloating} />
          </div>,
          document.body,
        )}
    </div>
  );
}

// ── View ────────────────────────────────────────────────────────────────

interface ViewProps {
  lines: Line[];
  typing: Typing | null;
  booted: boolean;
  onRun: (cmd: string) => void;
  onSkip: () => void;
  recall: (dir: -1 | 1, current: string, index: number | null) => { value: string; index: number | null };
  variant: "hero" | "floating";
  inputRef: RefObject<HTMLInputElement | null>;
  live: boolean;
  onClose?: () => void;
}

function TerminalView({ lines, typing, booted, onRun, onSkip, recall, variant, inputRef, live, onClose }: ViewProps) {
  const [value, setValue] = useState("");
  const [histIndex, setHistIndex] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const floating = variant === "floating";

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, typing]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onRun(value);
    setValue("");
    setHistIndex(null);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const r = recall(e.key === "ArrowUp" ? -1 : 1, value, histIndex);
      setValue(r.value);
      setHistIndex(r.index);
    } else if (e.key === "Escape") {
      if (onClose) onClose();
      else e.currentTarget.blur();
    } else if (e.key === "Tab" && value && !value.includes(" ")) {
      const hits = COMMANDS.filter((c) => c.startsWith(value.toLowerCase()));
      if (hits.length === 1 && hits[0] !== value) {
        e.preventDefault();
        setValue(hits[0] + (hits[0] === "solve" ? ' "' : ""));
      }
    } else if (!booted) {
      onSkip();
    }
  };

  const focusInput = () => {
    if (window.getSelection()?.toString()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    inputRef.current?.focus();
  };

  return (
    <TerminalFrame
      title={floating ? "dhruvik · press Esc to close" : "~/dhruvik"}
      className={floating ? "shadow-[0_30px_80px_-20px_rgba(20,20,20,0.6)]" : undefined}
      actions={
        floating ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close terminal"
            className="-mr-1.5 grid size-7 place-items-center rounded-md text-[var(--on-stage-muted)] transition-colors hover:bg-white/5 hover:text-[var(--on-stage)] focus-visible:outline-2 focus-visible:outline-[var(--orange)]"
          >
            <X className="size-4" strokeWidth={1.75} />
          </button>
        ) : !booted ? (
          <button
            type="button"
            onClick={onSkip}
            className="rounded px-1.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[11px] text-[var(--on-stage-muted)] transition-colors hover:text-[var(--on-stage)] focus-visible:outline-2 focus-visible:outline-[var(--orange)]"
          >
            skip
          </button>
        ) : (
          <span className="hidden font-[family-name:var(--font-geist-mono)] text-[11px] text-[var(--on-stage-muted)] md:inline">
            press <kbd className="rounded border border-white/15 px-1 text-[var(--on-stage)]">/</kbd>
          </span>
        )
      }
    >
      {/* Output */}
      <div
        ref={scrollRef}
        onClick={focusInput}
        className={cn(
          "overflow-y-auto overscroll-contain px-4 pt-4 text-[12.5px] leading-[1.7] sm:px-5 sm:text-[13px]",
          floating ? "h-[200px]" : "h-[228px] sm:h-[260px]",
        )}
      >
        <div
          role="log"
          aria-live={live ? "polite" : "off"}
          aria-relevant="additions"
          aria-label="Terminal output"
        >
          {lines.map((l) => (
            <TermLine key={l.id} line={l} />
          ))}
        </div>
        {typing && (
          <div aria-hidden="true" className="whitespace-pre-wrap break-words">
            <span className="text-[var(--orange)]">$ </span>
            {typing.text.slice(0, typing.shown)}
            <span className="ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[0.2em] bg-[var(--on-stage)]/80" />
          </div>
        )}

        {/* Prompt */}
        <form onSubmit={submit} className="flex items-center gap-2 pt-1 pb-4">
          <label htmlFor={inputId} className="text-[var(--orange)]">
            <span aria-hidden="true">$</span>
            <span className="sr-only">Type a command, for example help</span>
          </label>
          <input
            id={inputId}
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => {
              if (!booted) onSkip();
            }}
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            placeholder={booted ? 'try: solve "invoices"' : ""}
            maxLength={120}
            className="min-w-0 flex-1 bg-transparent text-[16px] text-[var(--on-stage)] caret-[var(--orange)] outline-none placeholder:text-[var(--on-stage-muted)]/60 sm:text-[13px]"
          />
        </form>
      </div>

      {/* Chips for touch */}
      <div className="flex gap-2 overflow-x-auto border-t border-white/[0.06] px-4 py-3 [scrollbar-width:none] sm:flex-wrap sm:px-5">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onRun(c)}
            className="shrink-0 rounded-full border border-white/10 px-3 py-1.5 text-[12px] text-[var(--on-stage-muted)] transition-colors hover:border-[var(--orange)]/50 hover:text-[var(--on-stage)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
          >
            {c}
          </button>
        ))}
      </div>
    </TerminalFrame>
  );
}

function TermLine({ line }: { line: Line }) {
  const base = "whitespace-pre-wrap break-words";
  switch (line.kind) {
    case "cmd":
      return (
        <div className={base}>
          <span className="text-[var(--orange)]">$ </span>
          {line.text}
        </div>
      );
    case "ok":
      return (
        <div className={base}>
          <span className="text-[var(--term-green)]">✓ </span>
          {line.text.split(/(✓)/).map((part, i) =>
            part === "✓" ? (
              <span key={i} className="text-[var(--term-green)]">
                ✓
              </span>
            ) : (
              part
            ),
          )}
        </div>
      );
    case "arrow":
      return (
        <div className={base}>
          <span className="text-[var(--orange)]">→ </span>
          {line.text}
        </div>
      );
    case "accent":
      return <div className={cn(base, "text-[var(--highlight)]")}>{line.text}</div>;
    case "hint":
      return (
        <div className={cn(base, "text-[var(--on-stage-muted)]")}>
          <span className="text-[var(--orange)]">? </span>
          {line.text}
        </div>
      );
    case "muted":
      return <div className={cn(base, "text-[var(--on-stage-muted)]")}>{line.text}</div>;
    default:
      return <div className={cn(base, "text-[var(--on-stage)]")}>{line.text}</div>;
  }
}
