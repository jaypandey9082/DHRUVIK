"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { FileText, Lock, ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { INVOICE_SAMPLES, formatInr, invoiceTotals, type InvoiceSample } from "@/content/demos";
import { TerminalFrame } from "./TerminalFrame";
import { prefersReducedMotion } from "./useReducedMotion";

type Phase = "idle" | "reading" | "filling" | "review" | "done";

const READ_MS = 900;
const FIELD_MS = 200;

export interface InvoiceDemoProps {
  /** Run the first sample when the demo scrolls into view. Default true. */
  autoPlay?: boolean;
  className?: string;
}

/**
 * "Invoice → structured data": a mock invoice is read, fields fill in one by
 * one with confidence scores, one field waits for a person to approve, then it
 * is posted to the books. Scripted and fully client-side: no upload, no network.
 */
export function InvoiceDemo({ autoPlay = true, className }: InvoiceDemoProps) {
  const [sample, setSample] = useState<InvoiceSample>(INVOICE_SAMPLES[0]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [filled, setFilled] = useState(0);
  const started = useRef(false);
  const timers = useRef<number[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const extract = (s: InvoiceSample) => {
    clearTimers();
    started.current = true;
    setSample(s);
    setFilled(0);
    const n = s.fields.length;
    if (prefersReducedMotion()) {
      setFilled(n);
      setPhase("review");
      return;
    }
    setPhase("reading");
    later(() => setPhase("filling"), READ_MS);
    for (let i = 1; i <= n; i++) later(() => setFilled(i), READ_MS + FIELD_MS * i);
    later(() => setPhase("review"), READ_MS + FIELD_MS * n + 250);
  };

  const choose = (s: InvoiceSample) => {
    clearTimers();
    setSample(s);
    setFilled(0);
    setPhase("idle");
  };

  const autoStart = useEffectEvent(() => {
    if (!started.current) extract(INVOICE_SAMPLES[0]);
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

  const flagged = sample.fields.find((f) => f.review);
  const highlight = phase === "filling" && filled > 0 ? sample.fields[filled - 1]?.key : null;
  const busy = phase === "reading" || phase === "filling";

  const status =
    phase === "reading"
      ? `Reading the ${sample.vendor.name} invoice.`
      : phase === "review"
        ? `${sample.fields.length} fields extracted. ${flagged ? `${flagged.label} needs review: ${flagged.review}` : ""}`
        : phase === "done"
          ? `Approved and sent to ${sample.destination}. This is a demo, nothing was sent.`
          : "";

  return (
    <div ref={rootRef} className={cn("min-w-0 text-[var(--ink)]", className)}>
      {/* Samples */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <p className="shrink-0 text-[14px] text-[var(--muted)]">Pick a document:</p>
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap sm:pb-0">
          {INVOICE_SAMPLES.map((s) => {
            const on = sample.id === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={on}
                onClick={() => choose(s)}
                className={cn(
                  "min-h-10 shrink-0 rounded-full border px-4 text-[14px] font-medium whitespace-nowrap transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]",
                  on
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--cream)]"
                    : "border-[var(--line)] bg-white/70 hover:border-[var(--ink)]/30",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-8">
        <div className="min-w-0">
          <InvoicePaper sample={sample} phase={phase} highlight={highlight} flaggedKey={phase === "review" ? flagged?.key : undefined} />
          <button
            type="button"
            onClick={() => extract(sample)}
            disabled={busy}
            className={cn(
              "mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-[14.5px] font-medium transition-colors sm:w-auto",
              "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--orange)]",
              busy
                ? "cursor-wait bg-[var(--ink)]/70 text-[var(--cream)]"
                : "bg-[var(--ink)] text-[var(--cream)] hover:bg-black",
            )}
          >
            <ScanLine className="size-4" strokeWidth={1.75} aria-hidden="true" />
            {busy ? "Extracting…" : phase === "idle" ? "Extract" : "Run again"}
          </button>
        </div>

        <ExtractPanel sample={sample} phase={phase} filled={filled} onApprove={() => setPhase("done")} />
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {status}
      </p>

      <p className="mt-5 flex items-start gap-1.5 text-[13px] leading-snug text-[var(--muted)]">
        <Lock className="mt-[2px] size-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        Demo with made-up data. Nothing is uploaded: it all runs in your browser.
      </p>
    </div>
  );
}

// ── Mock invoice ────────────────────────────────────────────────────────

function InvoicePaper({
  sample: s,
  phase,
  highlight,
  flaggedKey,
}: {
  sample: InvoiceSample;
  phase: Phase;
  highlight: string | null;
  flaggedKey?: string;
}) {
  const { subtotal, tax, total } = invoiceTotals(s);
  const mark = (key: string) =>
    cn(
      "rounded-sm transition-colors duration-200 motion-reduce:transition-none",
      highlight === key && "bg-[var(--highlight)]/50",
      flaggedKey === key && "outline-2 outline-offset-1 outline-dashed outline-[var(--orange)]",
    );
  const half = s.tax.rate / 2;

  return (
    <figure
      aria-label={`Sample invoice from ${s.vendor.name}`}
      className="relative overflow-hidden rounded-xl border border-[var(--line)] bg-white p-4 text-[12px] leading-snug text-[#2a2a2a] shadow-[0_20px_50px_-30px_rgba(20,20,20,0.5)] sm:p-5 sm:text-[12.5px]"
    >
      {phase === "reading" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-full h-10 -translate-y-full bg-gradient-to-b from-transparent to-[var(--orange)]/25 transition-[top] duration-[900ms] ease-in-out starting:top-0 motion-reduce:hidden"
        >
          <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--orange)]" />
        </span>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn("text-[14.5px] font-semibold text-[var(--ink)]", mark("vendor_name"))}>{s.vendor.name}</p>
          <p className="mt-0.5 text-[#5a5a5a]">{s.vendor.address}</p>
          <p className="mt-0.5 font-[family-name:var(--font-geist-mono)] text-[11.5px]">
            GSTIN <span className={mark("vendor_gstin")}>{s.vendor.gstin}</span>
          </p>
        </div>
        <p className="shrink-0 rounded bg-[var(--cream-2)] px-2 py-1 font-[family-name:var(--font-geist-mono)] text-[10.5px] tracking-[0.1em] uppercase">
          Tax invoice
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 border-y border-dashed border-[#d9d6cf] py-2.5">
        <p>
          <span className="text-[#5a5a5a]">Invoice no. </span>
          <span className={cn("font-medium", mark("invoice_no"))}>{s.number}</span>
        </p>
        <p>
          <span className="text-[#5a5a5a]">Date </span>
          <span className={cn("font-medium", mark("invoice_date"))}>{s.date}</span>
        </p>
        <p className="col-span-2">
          <span className="text-[#5a5a5a]">Bill to </span>
          <span className="font-medium">{s.buyer.name}</span>
          <span className="font-[family-name:var(--font-geist-mono)] text-[11px] text-[#5a5a5a]"> · {s.buyer.gstin}</span>
        </p>
        <p className="col-span-2">
          <span className="text-[#5a5a5a]">Due </span>
          <span className={cn("font-medium", mark("due_date"))}>{s.due || "—"}</span>
        </p>
      </div>

      <table className={cn("mt-2.5 w-full table-fixed border-collapse", mark("line_items"))}>
        <caption className="sr-only">Line items</caption>
        <thead>
          <tr className="text-left text-[10.5px] tracking-[0.06em] text-[#5a5a5a] uppercase">
            <th scope="col" className="w-[46%] py-1 font-medium">Item</th>
            <th scope="col" className="py-1 text-right font-medium">Qty</th>
            <th scope="col" className="py-1 text-right font-medium">Rate</th>
            <th scope="col" className="py-1 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {s.lines.map((l) => (
            <tr key={l.item} className="border-t border-[#eceae4] align-top">
              <td className="py-1.5 pr-2 break-words">{l.item}</td>
              <td className="py-1.5 text-right">{l.qty.toLocaleString("en-IN")}</td>
              <td className="py-1.5 text-right">{l.rate.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
              <td className="py-1.5 text-right">
                {(l.printed ?? l.qty * l.rate).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-2 ml-auto grid w-full max-w-[240px] grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-t border-[#d9d6cf] pt-2 tabular-nums">
        <dt className="text-[#5a5a5a]">Taxable value</dt>
        <dd className={cn("text-right", mark("subtotal"))}>{formatInr(subtotal)}</dd>
        {s.tax.kind === "igst" ? (
          <>
            <dt className="text-[#5a5a5a]">IGST {s.tax.rate}%</dt>
            <dd className={cn("text-right", mark("tax"))}>{formatInr(tax)}</dd>
          </>
        ) : (
          <>
            <dt className="text-[#5a5a5a]">
              CGST {half}% + SGST {half}%
            </dt>
            <dd className={cn("text-right", mark("tax"))}>{formatInr(tax)}</dd>
          </>
        )}
        <dt className="font-semibold text-[var(--ink)]">Total</dt>
        <dd className={cn("text-right font-semibold text-[var(--ink)]", mark("total"))}>{formatInr(total)}</dd>
      </dl>

      <figcaption className="mt-3 flex items-center gap-1.5 text-[11px] text-[#5a5a5a]">
        <FileText className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        {s.source} · made-up vendor and numbers
      </figcaption>
    </figure>
  );
}

// ── Extraction panel ────────────────────────────────────────────────────

function ExtractPanel({
  sample: s,
  phase,
  filled,
  onApprove,
}: {
  sample: InvoiceSample;
  phase: Phase;
  filled: number;
  onApprove: () => void;
}) {
  const fileName = `${s.id}_invoice.${s.source.startsWith("PDF") ? "pdf" : "jpg"}`;
  return (
    <TerminalFrame title="extract.json" bodyClassName="px-4 py-4 text-[12px] leading-[1.7] sm:px-5 sm:text-[12.5px]">
      <p aria-hidden="true">
        <span className="text-[var(--orange)]">$ </span>
        dhruvik extract {fileName}
      </p>

      {phase === "idle" && <p className="text-[var(--on-stage-muted)]">Press Extract to read this document.</p>}
      {phase === "reading" && <p className="text-[var(--on-stage-muted)]">reading document…</p>}

      {phase !== "idle" && phase !== "reading" && (
        <>
          <div className="mt-2 flex justify-between text-[10.5px] tracking-[0.1em] text-[var(--on-stage-muted)] uppercase">
            <span>Field</span>
            <span>Confidence</span>
          </div>
          <ul className="mt-1 divide-y divide-white/[0.06]" aria-label="Extracted fields">
            {s.fields.map((f, i) => {
              const done = i < filled;
              const pct = Math.round(f.confidence * 100);
              const low = f.confidence < 0.8;
              const needsReview = !!f.review && done && (phase === "review" || phase === "done");
              return (
                <li
                  key={f.key}
                  className={cn("py-1.5", needsReview && "-mx-2 rounded-md border-l-2 border-[var(--orange)] bg-white/[0.04] px-2")}
                >
                  <div className="flex items-baseline gap-3">
                    <span className="min-w-0 flex-1">
                      <span className="text-[var(--on-stage-muted)]">{f.key}: </span>
                      {done ? (
                        <span className="break-words text-[var(--term-green)]">{f.value}</span>
                      ) : (
                        <span className="text-[var(--on-stage-muted)]">…</span>
                      )}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 tabular-nums",
                        !done ? "text-[var(--on-stage-muted)]" : low ? "text-[var(--highlight)]" : "text-[var(--on-stage)]",
                      )}
                    >
                      {done ? `${pct}%` : "--"}
                      {done && <span className="sr-only"> confidence</span>}
                    </span>
                  </div>
                  {needsReview && (
                    <div className="mt-1.5 font-[family-name:var(--font-geist-sans)] text-[12.5px] leading-snug">
                      <p className="font-[family-name:var(--font-geist-mono)] text-[10.5px] tracking-[0.1em] text-[var(--highlight)] uppercase">
                        Needs review
                      </p>
                      <p className="mt-0.5 text-[var(--on-stage)]">{f.review}</p>
                      {phase === "review" ? (
                        <button
                          type="button"
                          onClick={onApprove}
                          className="mt-2 rounded-full bg-[var(--on-stage)] px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
                        >
                          Approve field
                        </button>
                      ) : (
                        <p className="mt-1 text-[var(--term-green)]">✓ Approved by you</p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          {phase === "review" && (
            <p className="mt-3 text-[var(--on-stage-muted)]">
              <span className="text-[var(--orange)]">→ </span>waiting for a person to approve 1 field
            </p>
          )}
          {phase === "done" && (
            <div className="mt-3">
              <p>
                <span className="text-[var(--term-green)]">✓ </span>
                {s.destination === "Tally" ? "purchase voucher created in Tally" : "row added to Google Sheets"}
              </p>
              <p>
                <span className="text-[var(--term-green)]">✓ </span>original file linked to the entry
              </p>
              <p className="text-[var(--on-stage-muted)]">demo only: nothing was sent anywhere</p>
            </div>
          )}
        </>
      )}
    </TerminalFrame>
  );
}
