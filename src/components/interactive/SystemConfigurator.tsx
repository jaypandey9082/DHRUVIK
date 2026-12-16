"use client";

import { useEffect, useEffectEvent, useId, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, Link2, MessageCircle, ArrowRight } from "lucide-react";
import { setSystem } from "@/lib/story";
import { cn } from "@/lib/utils";
import {
  DEFAULT_STATE,
  INDUSTRIES,
  INDUSTRY_BY_ID,
  INR_PER_USD,
  LIMITS,
  NODE_LABEL,
  buildBlueprint,
  clamp,
  decodeSystem,
  encodeSystem,
  formatMoney,
  isPainCategory,
  painCategoryLabel,
  selectedPains,
  type Currency,
  type IndustryId,
  type PainCategory,
  type SystemState,
} from "@/content/configurator";
import { onPreselect, takePendingPreselect, SYSTEM_SECTION_ID } from "./bus";
import { CountUp } from "./CountUp";
import { TerminalFrame } from "./TerminalFrame";
import { whatsappLink } from "./constants";

const fmtHours = (n: number) => Math.round(n).toLocaleString("en-IN");
const fmtInr = (n: number) => formatMoney(n, "inr");
const fmtUsd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

function painsForCategories(industry: IndustryId, cats: Set<PainCategory>): string[] {
  return INDUSTRY_BY_ID[industry].pains.filter((p) => cats.has(p.category)).map((p) => p.id);
}

export interface SystemConfiguratorProps {
  /** Render the built-in eyebrow + heading. Pass false if the page renders its own. */
  withHeading?: boolean;
  className?: string;
}

/**
 * "Build your system": industry → pains → numbers → blueprint + estimate.
 * Place it inside the section with id="build-your-system".
 * Stores nothing and makes no network calls. State lives in the URL (?sys=).
 */
export function SystemConfigurator({ withHeading = true, className }: SystemConfiguratorProps) {
  const [state, setState] = useState<SystemState>(DEFAULT_STATE);
  const [pendingCat, setPendingCat] = useState<PainCategory | null>(null);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const ready = useRef(false);
  const ids = { industry: useId(), pains: useId(), numbers: useId() };

  const blueprint = useMemo(() => buildBlueprint(state), [state]);
  const code = useMemo(() => encodeSystem(state), [state]);
  const nodesKey = blueprint.nodes.join(",");

  // ── Preselect (bus or ?pain=) ───────────────────────────────────────
  const applyPreselect = useEffectEvent((cat: PainCategory) => {
    const label = painCategoryLabel(cat);
    if (!state.industry) {
      setPendingCat(cat);
      setNotice(`You asked about ${label}. Pick your business type and it will be ticked.`);
      return;
    }
    const add = painsForCategories(state.industry, new Set([cat]));
    if (add.length === 0) {
      setNotice(`No "${label}" option for ${INDUSTRY_BY_ID[state.industry].label} yet. Pick the closest one.`);
      return;
    }
    setState((s) => ({ ...s, pains: Array.from(new Set([...s.pains, ...add])) }));
    setNotice(`Ticked: ${label}.`);
  });

  // Restore from the URL (?sys= or ?pain=) and listen for preselects.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const sys = params.get("sys");
      const decoded = sys ? decodeSystem(sys) : null;
      if (decoded) setState(decoded);
      const pain = params.get("pain");
      if (params.has("pain")) {
        params.delete("pain");
        const qs = params.toString();
        window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
      }
      ready.current = true;
      const pendingFromBus = takePendingPreselect();
      const cat = pendingFromBus ?? (isPainCategory(pain) ? pain : null);
      if (cat) {
        if (decoded?.industry) {
          const add = painsForCategories(decoded.industry, new Set([cat]));
          setState({ ...decoded, pains: Array.from(new Set([...decoded.pains, ...add])) });
        } else {
          setPendingCat(cat);
          setNotice(`You asked about ${painCategoryLabel(cat)}. Pick your business type and it will be ticked.`);
        }
      }
    });
    const off = onPreselect((cat) => applyPreselect(cat));
    return () => {
      cancelAnimationFrame(raf);
      off();
    };
  }, []);

  // Keep the URL shareable. Debounced so slider drags don't spam history.
  useEffect(() => {
    if (!ready.current) return;
    const t = window.setTimeout(() => {
      const url = new URL(window.location.href);
      const current = url.searchParams.get("sys");
      if (code === current || (!code && current === null)) return;
      if (code) url.searchParams.set("sys", code);
      else url.searchParams.delete("sys");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }, 300);
    return () => window.clearTimeout(t);
  }, [code]);

  // Tell the 3D scene which nodes to light up.
  useEffect(() => {
    setSystem(state.industry, nodesKey ? nodesKey.split(",") : []);
  }, [state.industry, nodesKey]);

  useEffect(() => () => setSystem(null, []), []);

  // ── Handlers ─────────────────────────────────────────────────────────
  const pickIndustry = (id: IndustryId) => {
    setState((s) => {
      if (s.industry === id) return s;
      const cats = new Set<PainCategory>(selectedPains(s).map((p) => p.category));
      if (pendingCat) cats.add(pendingCat);
      return { ...s, industry: id, pains: painsForCategories(id, cats) };
    });
    if (pendingCat) {
      setNotice(`Ticked: ${painCategoryLabel(pendingCat)}.`);
      setPendingCat(null);
    }
  };

  const togglePain = (id: string) =>
    setState((s) => ({
      ...s,
      pains: s.pains.includes(id) ? s.pains.filter((p) => p !== id) : [...s.pains, id],
    }));

  const setNum = (key: "leads" | "team" | "wage", v: number) =>
    setState((s) => ({ ...s, [key]: v }));

  const shareUrl = () => {
    if (typeof window === "undefined") return "";
    const base = `${window.location.origin}${window.location.pathname}`;
    return code ? `${base}?sys=${code}#${SYSTEM_SECTION_ID}` : `${base}#${SYSTEM_SECTION_ID}`;
  };

  const copyLink = async () => {
    const url = shareUrl();
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const pains = selectedPains(state);
  const industry = state.industry ? INDUSTRY_BY_ID[state.industry] : null;
  const money = state.currency === "usd" ? blueprint.valuePerMonthInr / INR_PER_USD : blueprint.valuePerMonthInr;
  const moneyText = formatMoney(blueprint.valuePerMonthInr, state.currency);
  const hasSystem = !!industry && pains.length > 0;

  const whatsappHref = () => {
    const lines = hasSystem
      ? [
          "Hi DHRUVIK, I built a system on your website.",
          `Business: ${industry!.label}`,
          "Problems:",
          ...pains.map((p) => `- ${p.label}`),
          `System: ${blueprint.nodes.map((n) => NODE_LABEL[n]).join(", ")}`,
          `Your estimate: about ${blueprint.hoursPerMonth} hours/month (${moneyText}/month)`,
          `Link: ${shareUrl()}`,
        ]
      : ["Hi DHRUVIK, I'd like to talk about a system for my business."];
    return whatsappLink(lines.join("\n"));
  };

  const auditHref = code ? `/audit?sys=${code}` : "/audit";

  return (
    <div className={cn("text-[var(--ink)]", className)}>
      {withHeading && (
        <div className="mb-8 max-w-2xl sm:mb-12">
          <p className="font-[family-name:var(--font-geist-mono)] text-[11px] tracking-[0.14em] text-[var(--orange-deep)] uppercase">
            Build your system
          </p>
          <h2 className="mt-3 text-[32px] leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-[44px]">
            Pick your business and what&apos;s going wrong.
          </h2>
          <p className="mt-4 text-[16px] leading-relaxed text-[var(--muted)] sm:text-[17px]">
            You get the system we would build, and a rough idea of the admin time it gives back.
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)] lg:gap-10">
        {/* ── Steps ── */}
        <div className="space-y-4">
          <Step n={1} title="What kind of business is it?" id={ids.industry}>
            <div role="radiogroup" aria-labelledby={ids.industry} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {INDUSTRIES.map((ind) => (
                <label key={ind.id} className="relative block cursor-pointer">
                  <input
                    type="radio"
                    name={`${ids.industry}-industry`}
                    value={ind.id}
                    checked={state.industry === ind.id}
                    onChange={() => pickIndustry(ind.id)}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      "flex min-h-12 items-center rounded-xl border border-[var(--line)] bg-white/70 px-3.5 py-2.5 text-[14px] leading-snug font-medium transition-colors sm:text-[15px]",
                      "hover:border-[var(--ink)]/25",
                      "peer-checked:border-[var(--ink)] peer-checked:bg-[var(--ink)] peer-checked:text-[var(--cream)]",
                      "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--orange)]",
                    )}
                  >
                    {ind.label}
                  </span>
                </label>
              ))}
            </div>
          </Step>

          <Step n={2} title="What's going wrong?" hint="Tick all that apply." id={ids.pains}>
            {industry ? (
              <ul className="grid gap-2" aria-labelledby={ids.pains}>
                {industry.pains.map((p) => {
                  const on = state.pains.includes(p.id);
                  return (
                    <li key={p.id}>
                      <label className="relative flex cursor-pointer items-start gap-3">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => togglePain(p.id)}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-[14.5px] leading-snug transition-colors sm:text-[15px]",
                            on
                              ? "border-[var(--orange)]/60 bg-[var(--orange)]/[0.07]"
                              : "border-[var(--line)] bg-white/70 hover:border-[var(--ink)]/25",
                            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--orange)]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mt-px grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors",
                              on ? "border-[var(--orange)] bg-[var(--orange)] text-white" : "border-[var(--ink)]/25 bg-white",
                            )}
                          >
                            {on && <Check className="size-3" strokeWidth={3} />}
                          </span>
                          {p.label}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-xl border border-dashed border-[var(--ink)]/15 px-4 py-5 text-[14px] text-[var(--muted)]">
                {pendingCat
                  ? `You asked about ${painCategoryLabel(pendingCat)}. Pick your business type above and it will be ticked.`
                  : "Pick a business type first."}
              </p>
            )}
          </Step>

          <Step n={3} title="Your numbers" hint="Rough is fine." id={ids.numbers}>
            <div className="grid gap-5">
              <Slider
                label="New enquiries per week"
                value={state.leads}
                min={LIMITS.leads.min}
                max={LIMITS.leads.max}
                step={LIMITS.leads.step}
                onChange={(v) => setNum("leads", v)}
              />
              <Slider
                label="People doing admin work"
                value={state.team}
                min={LIMITS.team.min}
                max={LIMITS.team.max}
                step={LIMITS.team.step}
                onChange={(v) => setNum("team", v)}
              />
              <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <WageInput value={state.wage} onChange={(v) => setNum("wage", v)} />
                <CurrencyToggle value={state.currency} onChange={(c) => setState((s) => ({ ...s, currency: c }))} />
              </div>
            </div>
          </Step>
        </div>

        {/* ── Output ── */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <TerminalFrame title="blueprint" bodyClassName="px-4 py-5 text-[12.5px] leading-[1.7] sm:px-5 sm:text-[13px]">
            <div>
              <span className="text-[var(--orange)]">$ </span>
              dhruvik build{industry ? ` --for "${industry.label.toLowerCase()}"` : ""}
            </div>

            {!hasSystem ? (
              <p className="mt-2 text-[var(--on-stage-muted)]">
                {industry ? "Tick at least one problem to see the system." : "Pick a business type and a problem to see the system."}
              </p>
            ) : (
              <>
                <p className="mt-4 text-[11px] tracking-[0.12em] text-[var(--on-stage-muted)] uppercase">What we&apos;d build</p>
                <ul className="mt-1.5 grid grid-cols-2 gap-x-4">
                  {blueprint.nodes.map((n) => (
                    <li key={n} className="truncate">
                      <span className="text-[var(--term-green)]">✓ </span>
                      {NODE_LABEL[n]}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[11px] tracking-[0.12em] text-[var(--on-stage-muted)] uppercase">Workflows</p>
                <ul className="mt-1.5 space-y-1">
                  {blueprint.workflow.map((w, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[var(--orange)]">→</span>
                      <span className="text-[var(--on-stage)]/90">{w}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-5 font-[family-name:var(--font-geist-sans)]">
              <Stat label="Admin time saved">
                <CountUp value={hasSystem ? blueprint.hoursPerMonth : 0} format={fmtHours} />
                <span className="ml-1 text-[15px] font-normal text-[var(--on-stage-muted)]">h/mo</span>
              </Stat>
              <Stat label="Worth about">
                <CountUp
                  key={state.currency}
                  value={hasSystem ? money : 0}
                  format={state.currency === "usd" ? fmtUsd : fmtInr}
                />
                <span className="ml-1 text-[15px] font-normal text-[var(--on-stage-muted)]">/mo</span>
              </Stat>
            </div>
            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {hasSystem
                ? `Estimate: about ${blueprint.hoursPerMonth} hours of admin time a month, worth about ${moneyText}.`
                : ""}
            </p>

            <p className="mt-4 flex gap-2 rounded-lg border border-[var(--highlight)]/30 bg-[var(--highlight)]/[0.06] px-3 py-2.5 font-[family-name:var(--font-geist-sans)] text-[12.5px] leading-snug text-[var(--on-stage)]">
              <span aria-hidden="true" className="mt-[5px] size-1.5 shrink-0 rounded-full bg-[var(--highlight)]" />
              Illustrative estimate, not a guarantee. We confirm real numbers in the free audit.
            </p>
          </TerminalFrame>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <Link
              href={auditHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-6 text-[15px] font-medium text-[var(--cream)] transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
            >
              Book a free audit of this system
              <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
            </Link>
            <a
              href={whatsappHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--ink)]/15 bg-white/60 px-5 text-[15px] font-medium transition-colors hover:border-[var(--ink)]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)]"
            >
              <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Send this on WhatsApp
            </a>
            <button
              type="button"
              onClick={copyLink}
              disabled={!code}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--orange)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? <Check className="size-4" strokeWidth={2} aria-hidden="true" /> : <Link2 className="size-4" strokeWidth={1.75} aria-hidden="true" />}
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {copied ? "Link copied to clipboard." : ""}
          </p>
          <p className="sr-only" aria-live="polite">
            {notice}
          </p>

          <details className="group mt-5 text-[13.5px] leading-relaxed text-[var(--muted)]">
            <summary className="cursor-pointer list-none font-medium text-[var(--ink)]/80 hover:text-[var(--ink)] [&::-webkit-details-marker]:hidden">
              <span className="mr-1.5 inline-block transition-transform group-open:rotate-90" aria-hidden="true">›</span>
              How we estimate
            </summary>
            <div className="mt-2 space-y-2 pl-4">
              <p>
                Each problem has a typical number of staff minutes it costs each time it happens: a lead copied into a sheet,
                a call to confirm an appointment, a bill made by hand. We multiply by how often it happens (per enquiry, or per
                admin person per week), then count only 60% of that, because not everything gets automated on day one and
                people still approve what the system drafts.
              </p>
              <p>
                Savings are capped at 40% of your admin team&apos;s hours. Value is hours × your admin cost per hour
                {state.currency === "usd" ? ` (shown in dollars at ₹${INR_PER_USD} = $1)` : ""}.
              </p>
              <p>
                It counts staff time only. Sales from leads you stop losing are not included, so the real number is often
                higher, but we&apos;d rather show it to you in the audit than promise it here.
              </p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}

// ── Pieces ──────────────────────────────────────────────────────────────

function Step({ n, title, hint, id, children }: { n: number; title: string; hint?: string; id: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[var(--line)] bg-[var(--cream-2)]/70 p-4 sm:p-6">
      <div className="mb-4 flex items-baseline gap-3">
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 translate-y-[-1px] place-items-center self-center rounded-full bg-[var(--ink)] font-[family-name:var(--font-geist-mono)] text-[11px] text-[var(--cream)]"
        >
          {n}
        </span>
        <h3 id={id} className="text-[17px] font-semibold tracking-[-0.01em] sm:text-[18px]">
          <span className="sr-only">Step {n}: </span>
          {title}
        </h3>
        {hint && <span className="ml-auto hidden text-[13px] text-[var(--muted)] sm:inline">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="font-[family-name:var(--font-geist-mono)] text-[10.5px] tracking-[0.12em] text-[var(--on-stage-muted)] uppercase">
        {label}
      </p>
      <p className="mt-1 text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-[34px]">
        {children}
      </p>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14.5px] font-medium">
          {label}
        </label>
        <output htmlFor={id} className="font-[family-name:var(--font-geist-mono)] text-[14px] tabular-nums">
          {value}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-6 w-full cursor-pointer accent-[var(--orange)]"
      />
    </div>
  );
}

function WageInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [lastValue, setLastValue] = useState(value);
  // Keep the text in step when the value changes from outside (URL restore).
  if (value !== lastValue) {
    setLastValue(value);
    setDraft(String(value));
  }
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[14.5px] font-medium">
        Admin cost per hour
      </label>
      <div className="flex h-11 w-40 items-center rounded-xl border border-[var(--line)] bg-white/80 px-3 focus-within:border-[var(--ink)]/40 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--orange)]">
        <span className="text-[var(--muted)]" aria-hidden="true">
          ₹
        </span>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={LIMITS.wage.min}
          max={LIMITS.wage.max}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && Number.isFinite(n) && n >= LIMITS.wage.min && n <= LIMITS.wage.max) {
              setLastValue(n);
              onChange(n);
            }
          }}
          onBlur={() => {
            const n = clamp(Number(draft) || LIMITS.wage.default, LIMITS.wage.min, LIMITS.wage.max);
            setDraft(String(n));
            setLastValue(n);
            onChange(n);
          }}
          className="min-w-0 flex-1 bg-transparent pl-1.5 font-[family-name:var(--font-geist-mono)] text-[16px] tabular-nums outline-none sm:text-[15px]"
          aria-describedby={`${id}-hint`}
        />
      </div>
      <p id={`${id}-hint`} className="mt-1.5 text-[12px] text-[var(--muted)]">
        Default ₹{LIMITS.wage.default}, a typical Indian admin wage.
      </p>
    </div>
  );
}

function CurrencyToggle({ value, onChange }: { value: Currency; onChange: (c: Currency) => void }) {
  const name = useId();
  const opts: { id: Currency; label: string }[] = [
    { id: "inr", label: "₹ INR" },
    { id: "usd", label: "$ USD" },
  ];
  return (
    <fieldset className="pb-6">
      <legend className="mb-2 text-[14.5px] font-medium">Show in</legend>
      <div className="inline-flex h-11 rounded-full border border-[var(--line)] bg-white/80 p-1">
        {opts.map((o) => (
          <label key={o.id} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onChange(o.id)}
              className="peer sr-only"
            />
            <span className="flex h-full items-center rounded-full px-3.5 text-[13.5px] font-medium text-[var(--muted)] transition-colors peer-checked:bg-[var(--ink)] peer-checked:text-[var(--cream)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-[var(--orange)]">
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
