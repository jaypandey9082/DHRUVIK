"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { FileText, Lock, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import { COMPANY_DOCS, DOCS_COMPANY, DOC_QUESTIONS, type DocQuestion } from "@/content/demos";
import { TerminalFrame } from "./TerminalFrame";
import { prefersReducedMotion } from "./useReducedMotion";

type Phase = "idle" | "searching" | "typing" | "done";

const SEARCH_MS = 650;
const CHARS_PER_TICK = 3;
const TICK_MS = 16;

const PASSAGES = Object.fromEntries(
  COMPANY_DOCS.flatMap((d) => d.passages.map((p) => [p.id, { ...p, doc: d }] as const)),
);

const PASSAGE_COUNT = Object.keys(PASSAGES).length;

/** Passage ids in order of first citation → 1-based numbers. */
function citationNumbers(q: DocQuestion): Map<string, number> {
  const map = new Map<string, number>();
  for (const seg of q.answer) if (seg.cite && !map.has(seg.cite)) map.set(seg.cite, map.size + 1);
  return map;
}

const answerText = (q: DocQuestion) => q.answer.map((s) => s.text).join("");

export interface AskDocsDemoProps {
  /** Ask the first question when the demo scrolls into view. Default true. */
  autoPlay?: boolean;
  className?: string;
}

/**
 * "Ask your documents": a scripted answer over three made-up company documents,
 * typed out with inline citations that highlight the source passage. One
 * question isn't covered by the documents, and the answer says so.
 * Runs in the browser; nothing is sent or stored.
 */
export function AskDocsDemo({ autoPlay = true, className }: AskDocsDemoProps) {
  const [question, setQuestion] = useState<DocQuestion | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [shown, setShown] = useState(0);
  const [focusCite, setFocusCite] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const passageRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const uid = useId();

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const ask = (q: DocQuestion) => {
    clearTimers();
    setQuestion(q);
    setFocusCite(null);
    const total = answerText(q).length;
    if (prefersReducedMotion()) {
      setShown(total);
      setPhase("done");
      return;
    }
    setShown(0);
    setPhase("searching");
    timers.current.push(
      window.setTimeout(() => {
        setPhase("typing");
        let n = 0;
        const step = () => {
          n = Math.min(total, n + CHARS_PER_TICK);
          setShown(n);
          if (n < total) timers.current.push(window.setTimeout(step, TICK_MS));
          else setPhase("done");
        };
        step();
      }, SEARCH_MS),
    );
  };

  const autoStart = useEffectEvent(() => {
    if (!question) ask(DOC_QUESTIONS[0]);
  });

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !autoPlay) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          autoStart();
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [autoPlay]);

  useEffect(() => {
    const list = timers;
    return () => list.current.forEach((t) => window.clearTimeout(t));
  }, []);

  const numbers = question ? citationNumbers(question) : new Map<string, number>();

  // Citations that have been typed out so far.
  const revealed = new Set<string>();
  if (question) {
    let used = 0;
    for (const seg of question.answer) {
      used += seg.text.length;
      if (seg.cite && shown >= used) revealed.add(seg.cite);
    }
  }

  const showCite = (id: string) => {
    setFocusCite(id);
    passageRefs.current[id]?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "nearest",
    });
  };

  const busy = phase === "searching" || phase === "typing";
  const announce =
    phase === "done" && question
      ? `${answerText(question)} ${
          numbers.size
            ? "Sources: " +
              [...numbers.keys()].map((id, i) => `${i + 1}, ${PASSAGES[id].doc.title}, ${PASSAGES[id].section}`).join("; ") +
              "."
            : ""
        }`
      : phase === "searching"
        ? "Searching your documents."
        : "";

  return (
    <div ref={rootRef} className={cn("min-w-0 text-[var(--ink)]", className)}>
      {/* Questions */}
      <div className="mb-5">
        <p className="mb-3 text-[14px] text-[var(--muted)]">Ask a question:</p>
        <div className="flex flex-wrap gap-2">
          {DOC_QUESTIONS.map((q) => {
            const on = question?.id === q.id;
            return (
              <button
                key={q.id}
                type="button"
                aria-pressed={on}
                onClick={() => ask(q)}
                className={cn(
                  "min-h-10 max-w-full rounded-2xl border px-4 py-2 text-left text-[14px] leading-snug font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]",
                  on
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--cream)]"
                    : "border-[var(--line)] bg-white/70 hover:border-[var(--ink)]/30",
                )}
              >
                {q.question}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-8">
        {/* Answer */}
        <TerminalFrame title="ask-your-docs" bodyClassName="px-4 py-4 text-[12.5px] leading-[1.75] sm:px-5 sm:text-[13px]">
          {!question ? (
            <p className="text-[var(--on-stage-muted)]">Pick a question above.</p>
          ) : (
            <>
              <p className="break-words">
                <span className="text-[var(--orange)]" aria-hidden="true">
                  ${" "}
                </span>
                <span className="sr-only">Question: </span>
                ask &quot;{question.question}&quot;
              </p>
              {phase === "searching" && (
                <p className="text-[var(--on-stage-muted)]">searching {COMPANY_DOCS.length} documents, {PASSAGE_COUNT} passages…</p>
              )}
              {phase !== "searching" && (
                <div className="mt-2 font-[family-name:var(--font-geist-sans)] text-[14.5px] leading-relaxed">
                  {question.notFound && phase === "done" && (
                    <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] px-2.5 py-0.5 font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.06em] text-[var(--highlight)] uppercase">
                      <SearchX className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                      Not in your documents
                    </p>
                  )}
                  <p>
                    <Typed question={question} shown={shown} numbers={numbers} onCite={showCite} active={focusCite} />
                    {busy && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-[var(--on-stage)]/70"
                      />
                    )}
                  </p>
                  {phase === "done" && numbers.size > 0 && (
                    <ol className="mt-3 space-y-0.5 border-t border-white/[0.07] pt-2.5 font-[family-name:var(--font-geist-mono)] text-[11.5px] text-[var(--on-stage-muted)]">
                      {[...numbers.keys()].map((id, i) => (
                        <li key={id}>
                          <span className="text-[var(--orange)]">[{i + 1}]</span> {PASSAGES[id].doc.title} · {PASSAGES[id].section}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              )}
            </>
          )}
        </TerminalFrame>

        {/* Sources */}
        <section aria-labelledby={`${uid}-docs`} className="min-w-0 rounded-2xl border border-[var(--line)] bg-white/80 p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id={`${uid}-docs`} className="font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.12em] text-[var(--muted)] uppercase">
              Your documents
            </h3>
            <p className="truncate text-[12px] text-[var(--muted)]">{DOCS_COMPANY}</p>
          </div>
          <div className="mt-3 space-y-4 md:max-h-[440px] md:overflow-y-auto md:pr-1">
            {COMPANY_DOCS.map((d) => (
              <div key={d.id}>
                <p className="flex items-center gap-1.5 text-[14px] font-semibold">
                  <FileText className="size-4 shrink-0 text-[var(--muted)]" strokeWidth={1.75} aria-hidden="true" />
                  {d.title}
                  <span className="text-[12px] font-normal text-[var(--muted)]">· {d.kind}</span>
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {d.passages.map((p) => {
                    const n = revealed.has(p.id) ? numbers.get(p.id) : undefined;
                    const focused = focusCite === p.id;
                    return (
                      <li
                        key={p.id}
                        ref={(el) => {
                          passageRefs.current[p.id] = el;
                        }}
                        className={cn(
                          "scroll-my-3 rounded-lg border px-3 py-2 text-[13px] leading-snug transition-colors duration-300 motion-reduce:transition-none",
                          n
                            ? "border-[var(--ink)]/15 bg-[var(--highlight)]/25"
                            : "border-transparent bg-[var(--cream-2)]/70 text-[var(--ink-2)]",
                          focused && "outline-2 outline-offset-1 outline-[var(--ink)]",
                        )}
                      >
                        <span className="mr-1.5 font-[family-name:var(--font-geist-mono)] text-[11px] text-[var(--muted)]">
                          {p.section}
                        </span>
                        {n && (
                          <span className="mr-1.5 rounded bg-[var(--ink)] px-1 font-[family-name:var(--font-geist-mono)] text-[11px] text-[var(--cream)]">
                            [{n}]<span className="sr-only"> cited</span>
                          </span>
                        )}
                        {p.text}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announce}
      </p>

      <p className="mt-5 flex items-start gap-1.5 text-[13px] leading-snug text-[var(--muted)]">
        <Lock className="mt-[2px] size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        Demo with made-up data. It runs in your browser and nothing is sent or stored.
      </p>
    </div>
  );
}

// ── Typed answer with citation chips ────────────────────────────────────

function Typed({
  question,
  shown,
  numbers,
  onCite,
  active,
}: {
  question: DocQuestion;
  shown: number;
  numbers: Map<string, number>;
  onCite: (id: string) => void;
  active: string | null;
}) {
  const starts = question.answer.map((_, i) =>
    question.answer.slice(0, i).reduce((sum, s) => sum + s.text.length, 0),
  );
  return (
    <>
      {question.answer.map((seg, i) => {
        const start = starts[i];
        const used = start + seg.text.length;
        if (shown <= start) return null;
        const text = seg.text.slice(0, Math.max(0, shown - start));
        const complete = shown >= used;
        const n = seg.cite ? numbers.get(seg.cite) : undefined;
        return (
          <span key={i}>
            {text}
            {complete && seg.cite && n && (
              <button
                type="button"
                onClick={() => onCite(seg.cite!)}
                aria-label={`Source ${n}: ${PASSAGES[seg.cite].doc.title}, ${PASSAGES[seg.cite].section}`}
                className={cn(
                  "mx-0.5 inline-block rounded px-0.5 align-baseline font-[family-name:var(--font-geist-mono)] text-[12px] text-[var(--orange)] transition-colors",
                  "hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--orange)]",
                  active === seg.cite && "bg-white/10",
                )}
              >
                [{n}]
              </button>
            )}
          </span>
        );
      })}
    </>
  );
}
