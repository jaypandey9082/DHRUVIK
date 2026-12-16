"use client";

import { useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { CheckCheck, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEMO_PRESETS, scriptedQualifier, type DemoPreset, type Qualification, type Qualifier } from "@/content/demos";
import { TerminalFrame } from "./TerminalFrame";
import { prefersReducedMotion } from "./useReducedMotion";

type Phase = "idle" | "reading" | "filling" | "done";
type Draft = "hidden" | "draft" | "sent";

const FIELDS: { key: keyof Qualification; json: string }[] = [
  { key: "intent", json: "intent" },
  { key: "budget", json: "budget" },
  { key: "urgency", json: "urgency" },
  { key: "leadScore", json: "lead_score" },
  { key: "nextStep", json: "next_step" },
];

const READ_MS = 650;
const FIELD_MS = 190;

export interface WhatsAppDemoProps {
  /**
   * Swap in a real qualifier in phase 2 (e.g. a server route call).
   * Defaults to the scripted presets.
   */
  qualifier?: Qualifier;
  /** Play the first preset when the demo scrolls into view. Default true. */
  autoPlay?: boolean;
  className?: string;
}

/**
 * "Watch a lead get qualified": WhatsApp message → AI reading → JSON fields →
 * CRM card → drafted reply waiting for approval. Scripted, runs locally,
 * finishes in under ~2 s per preset; instant under reduced motion.
 */
export function WhatsAppDemo({ qualifier = scriptedQualifier, autoPlay = true, className }: WhatsAppDemoProps) {
  const [preset, setPreset] = useState<DemoPreset | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<Qualification | null>(null);
  const [filled, setFilled] = useState(0);
  const [crmReady, setCrmReady] = useState(false);
  const [draft, setDraft] = useState<Draft>("hidden");
  const [error, setError] = useState("");

  const runId = useRef(0);
  const timers = useRef<number[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const ownId = useId();

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  const play = (p: DemoPreset) => {
    clearTimers();
    const id = ++runId.current;
    const reduced = prefersReducedMotion();
    setPreset(p);
    setResult(null);
    setFilled(0);
    setCrmReady(false);
    setDraft("hidden");
    setError("");
    setPhase("reading");

    const wait = new Promise<void>((r) => {
      if (reduced) r();
      else timers.current.push(window.setTimeout(r, READ_MS));
    });

    Promise.all([qualifier(p.message), wait])
      .then(([q]) => {
        if (id !== runId.current) return;
        setResult(q);
        if (reduced) {
          setFilled(FIELDS.length);
          setCrmReady(true);
          setDraft("draft");
          setPhase("done");
          return;
        }
        setPhase("filling");
        FIELDS.forEach((_, i) => {
          timers.current.push(window.setTimeout(() => setFilled(i + 1), FIELD_MS * (i + 1)));
        });
        const t = FIELD_MS * FIELDS.length;
        timers.current.push(window.setTimeout(() => setCrmReady(true), t + 150));
        timers.current.push(
          window.setTimeout(() => {
            setDraft("draft");
            setPhase("done");
          }, t + 500),
        );
      })
      .catch(() => {
        if (id !== runId.current) return;
        setPhase("idle");
        setError("Couldn't qualify this message. Try another one.");
      });
  };

  const autoStart = useEffectEvent(() => {
    if (preset) return;
    play(DEMO_PRESETS[0]);
  });

  // Auto-play the first preset once, when the demo comes into view.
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

  const busy = phase === "reading" || phase === "filling";

  return (
    <div ref={rootRef} className={cn("text-[var(--ink)]", className)}>
      {/* Presets */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="shrink-0 text-[14px] text-[var(--muted)]">Pick a message:</p>
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0">
          {DEMO_PRESETS.map((p) => {
            const active = preset?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => play(p)}
                className={cn(
                  "min-h-10 shrink-0 rounded-full border px-4 text-[14px] font-medium transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]",
                  active
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--cream)]"
                    : "border-[var(--line)] bg-white/70 hover:border-[var(--ink)]/30",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,340px)_minmax(0,1fr)] md:gap-8">
        <Phone preset={preset} phase={phase} result={result} draft={draft} onApprove={() => setDraft("sent")} />

        <div className="grid gap-4">
          <CrmCard preset={preset} result={result} ready={crmReady} />
          <JsonPanel preset={preset} phase={phase} result={result} filled={filled} draft={draft} />
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {error ||
          (phase === "done" && result && preset
            ? `${preset.customer.name}'s message qualified. Lead score ${result.leadScore}, urgency ${result.urgency}. Next step: ${result.nextStep}. A reply is drafted and needs approval.`
            : busy
              ? "Reading the message."
              : "")}
        {draft === "sent" ? " Reply approved and sent. This is a demo, nothing was sent." : ""}
      </p>
      {error && <p className="mt-3 text-[14px] text-[var(--orange-deep)]">{error}</p>}

      {/* Phase 2 hook: free-text input */}
      <div className="mt-6 rounded-2xl border border-dashed border-[var(--ink)]/15 bg-[var(--cream-2)]/60 p-4 sm:p-5">
        <label htmlFor={ownId} className="mb-2 flex items-center gap-2 text-[14.5px] font-medium">
          Try your own message
          <span className="rounded-full bg-[var(--ink)]/[0.06] px-2 py-0.5 font-[family-name:var(--font-geist-mono)] text-[10.5px] tracking-wide text-[var(--muted)] uppercase">
            Coming soon
          </span>
        </label>
        <div className="flex gap-2">
          <input
            id={ownId}
            type="text"
            disabled
            placeholder="e.g. Kal 4 baje demo class mil sakti hai?"
            aria-describedby={`${ownId}-note`}
            className="h-11 min-w-0 flex-1 cursor-not-allowed rounded-xl border border-[var(--line)] bg-white/60 px-3.5 text-[16px] text-[var(--muted)] placeholder:text-[var(--muted)]/70 sm:text-[15px]"
          />
          <button
            type="button"
            disabled
            className="h-11 shrink-0 cursor-not-allowed rounded-full bg-[var(--ink)]/20 px-5 text-[14px] font-medium text-[var(--cream)]"
          >
            Qualify
          </button>
        </div>
        <p id={`${ownId}-note`} className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-snug text-[var(--muted)]">
          <Lock className="mt-[2px] size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          When this goes live, your message is qualified and then discarded. Demo messages are never stored.
        </p>
      </div>
    </div>
  );
}

// ── Phone ───────────────────────────────────────────────────────────────

function Phone({
  preset,
  phase,
  result,
  draft,
  onApprove,
}: {
  preset: DemoPreset | null;
  phase: Phase;
  result: Qualification | null;
  draft: Draft;
  onApprove: () => void;
}) {
  const biz = preset?.business ?? { name: "Your business", initials: "YB", kind: "WhatsApp Business" };
  return (
    <figure
      aria-label="Sample WhatsApp conversation"
      className="mx-auto w-full max-w-[340px] rounded-[2.25rem] bg-[var(--ink)] p-2 shadow-[0_30px_60px_-30px_rgba(20,20,20,0.55)]"
    >
      <div className="overflow-hidden rounded-[1.8rem] bg-[#EFEAE2]">
        {/* Header */}
        <div className="flex items-center gap-3 bg-[#F7F5F0] px-4 pt-5 pb-3">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-[var(--orange)] text-[12px] font-semibold text-[var(--ink)]"
          >
            {biz.initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[14.5px] leading-tight font-semibold text-[#111B21]">{biz.name}</p>
            <p className="truncate text-[12px] text-[#56636b]">{biz.kind}</p>
          </div>
        </div>

        {/* Chat */}
        <div className="flex h-[360px] flex-col gap-2 overflow-y-auto px-3 py-3">
          <span className="mx-auto rounded-md bg-white/80 px-2 py-0.5 text-[11px] text-[#56636b] shadow-sm">Today</span>

          {!preset && (
            <p className="m-auto max-w-[220px] text-center text-[13px] leading-snug text-[#56636b]">
              Pick a message above to see how a lead gets read, scored and answered.
            </p>
          )}

          {preset && (
            <div
              key={`msg-${preset.id}`}
              className="max-w-[85%] self-start rounded-lg rounded-tl-none bg-white px-2.5 pt-1.5 pb-1 text-[14px] leading-snug text-[#111B21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)] transition-[opacity,translate] duration-300 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
            >
              <p className="mb-0.5 text-[12px] font-semibold text-[var(--orange-deep)]">{preset.customer.name}</p>
              <p>{preset.message}</p>
              <p className="mt-0.5 text-right text-[10.5px] text-[#56636b]">{preset.time}</p>
            </div>
          )}

          {preset && (phase === "reading" || phase === "filling") && (
            <span className="mx-auto mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#111B21]/[0.06] px-2.5 py-1 font-[family-name:var(--font-geist-mono)] text-[11px] text-[#54656F]">
              <span className="size-1.5 rounded-full bg-[var(--orange)] motion-safe:animate-pulse" aria-hidden="true" />
              AI reading…
            </span>
          )}

          {preset && result && draft !== "hidden" && (
            <div
              key={`draft-${preset.id}`}
              className={cn(
                "max-w-[88%] self-end rounded-lg rounded-tr-none px-2.5 pt-1.5 pb-1 text-[14px] leading-snug text-[#111B21] shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]",
                "transition-[opacity,translate] duration-300 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none",
                draft === "draft" ? "border border-dashed border-[var(--orange)]/70 bg-[#FFF6EF]" : "bg-[#D9FDD3]",
              )}
            >
              {draft === "draft" && (
                <p className="mb-1 font-[family-name:var(--font-geist-mono)] text-[10.5px] tracking-wide text-[var(--orange-deep)] uppercase">
                  Draft · needs approval
                </p>
              )}
              <p>{result.draftReply}</p>
              {draft === "draft" ? (
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={onApprove}
                    className="rounded-full bg-[var(--ink)] px-3 py-1.5 text-[12px] font-medium text-[var(--cream)] transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
                  >
                    Approve &amp; send
                  </button>
                </div>
              ) : (
                <p className="mt-0.5 flex items-center justify-end gap-1 text-[10.5px] text-[#56636b]">
                  {preset.time}
                  <CheckCheck className="size-3.5 text-[#53BDEB]" strokeWidth={2} aria-label="Read" />
                </p>
              )}
            </div>
          )}
        </div>

        {/* Composer (decorative) */}
        <div aria-hidden="true" className="flex items-center gap-2 bg-[#F7F5F0] px-3 py-2.5">
          <div className="h-9 flex-1 rounded-full bg-white px-4 text-[13px] leading-9 text-[#8696A0]">Message</div>
          <div className="size-9 rounded-full bg-[#1DAA61]" />
        </div>
      </div>
      <figcaption className="sr-only">Sample conversation. Names and numbers are made up.</figcaption>
    </figure>
  );
}

// ── CRM card ────────────────────────────────────────────────────────────

const STAGE_STYLE: Record<string, string> = {
  New: "bg-[var(--ink)]/[0.06] text-[var(--muted)]",
  Hot: "bg-[var(--orange)]/15 text-[var(--orange-deep)]",
  Warm: "bg-[var(--highlight)]/30 text-[var(--ink)]",
};

function CrmCard({ preset, result, ready }: { preset: DemoPreset | null; result: Qualification | null; ready: boolean }) {
  const show = ready && !!result && !!preset;
  const stage = show ? preset.crm.stage : "New";
  const score = show ? result.leadScore : 0;
  return (
    <section
      aria-label="CRM lead card"
      className="rounded-2xl border border-[var(--line)] bg-white/80 p-4 shadow-[0_1px_2px_rgba(20,20,20,0.04)] sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-[family-name:var(--font-geist-mono)] text-[10.5px] tracking-[0.12em] text-[var(--muted)] uppercase">
          CRM · Lead
        </p>
        <span className={cn("rounded-full px-2.5 py-0.5 text-[12px] font-medium transition-colors", STAGE_STYLE[stage] ?? STAGE_STYLE.New)}>
          {stage}
        </span>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[18px] font-semibold tracking-[-0.01em]">{preset?.customer.name ?? "Waiting for a message"}</p>
          <p className="truncate font-[family-name:var(--font-geist-mono)] text-[12px] text-[var(--muted)]">
            {preset ? `${preset.customer.phone} · ${preset.customer.source}` : "—"}
          </p>
        </div>
        <p className="shrink-0 text-right">
          <span className="text-[28px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{show ? score : "–"}</span>
          <span className="text-[13px] text-[var(--muted)]">/100</span>
        </p>
      </div>

      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-[var(--ink)]/[0.07]"
        role="meter"
        aria-label="Lead score"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={score}
      >
        <div
          className="h-full origin-left rounded-full bg-[var(--orange)] transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${score / 100})` }}
        />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-[13.5px]">
        <Field label="Intent" wide value={show ? result.intent : null} />
        <Field label="Budget" value={show ? (result.budget ?? "Not mentioned") : null} />
        <Field label="Urgency" value={show ? cap(result.urgency) : null} />
        <Field label="Owner" value={show ? preset.crm.owner : null} />
        <Field label="Source" value={preset ? preset.customer.source.split(" → ")[0] : null} />
        <Field label="Next step" wide value={show ? result.nextStep : null} />
      </dl>

      {show && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
          {preset.crm.tags.map((t) => (
            <li key={t} className="rounded-md bg-[var(--cream-2)] px-2 py-0.5 text-[12px] text-[var(--ink)]/80">
              {t}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Field({ label, value, wide }: { label: string; value: string | null; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "col-span-2")}>
      <dt className="text-[11.5px] text-[var(--muted)]">{label}</dt>
      <dd className="mt-0.5 leading-snug">
        {value ?? <span className="inline-block h-3 w-20 rounded bg-[var(--ink)]/[0.06] align-middle"><span className="sr-only">Pending</span></span>}
      </dd>
    </div>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ── JSON panel ──────────────────────────────────────────────────────────

function JsonPanel({
  preset,
  phase,
  result,
  filled,
  draft,
}: {
  preset: DemoPreset | null;
  phase: Phase;
  result: Qualification | null;
  filled: number;
  draft: Draft;
}) {
  return (
    <TerminalFrame title="qualify.json" bodyClassName="px-4 py-4 text-[12px] leading-[1.75] sm:px-5 sm:text-[12.5px]">
      <div aria-hidden="true">
        <div>
          <span className="text-[var(--orange)]">$ </span>
          dhruvik qualify --from whatsapp
        </div>
        {!preset ? (
          <div className="text-[var(--on-stage-muted)]">waiting for a message…</div>
        ) : (
          <>
            {phase === "reading" && <div className="text-[var(--on-stage-muted)]">reading message…</div>}
            {phase !== "reading" && result && (
              <pre className="font-[inherit] whitespace-pre-wrap break-words">
                <span className="text-[var(--on-stage-muted)]">{"{"}</span>
                {"\n"}
                {FIELDS.map((f, i) => {
                  const done = i < filled;
                  const raw = result[f.key];
                  const val = typeof raw === "number" ? String(raw) : raw === null ? "null" : JSON.stringify(raw);
                  return (
                    <span key={f.key} className="block pl-4">
                      <span className="text-[var(--on-stage-muted)]">&quot;{f.json}&quot;: </span>
                      {done ? (
                        <span className={typeof raw === "number" ? "text-[var(--highlight)]" : "text-[var(--term-green)]"}>{val}</span>
                      ) : (
                        <span className="text-[var(--on-stage-muted)]/60">…</span>
                      )}
                      {i < FIELDS.length - 1 && <span className="text-[var(--on-stage-muted)]">,</span>}
                    </span>
                  );
                })}
                <span className="text-[var(--on-stage-muted)]">{"}"}</span>
              </pre>
            )}
            {phase === "done" && (
              <>
                <div>
                  <span className="text-[var(--term-green)]">✓ </span>saved to CRM
                </div>
                <div>
                  <span className="text-[var(--term-green)]">✓ </span>
                  {draft === "sent" ? "reply approved and sent" : "reply drafted, waiting for approval"}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </TerminalFrame>
  );
}
