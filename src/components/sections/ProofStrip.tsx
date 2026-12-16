import { proof } from "@/content/site";

/** One real fact per pillar (Automate / Build / Create). */
export function ProofStrip() {
  return (
    <section aria-label="Proof" className="relative py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <ul className="theme-fade grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-border bg-border md:grid-cols-3">
          {proof.map((p) => (
            <li key={p.pillar} className="theme-fade flex min-w-0 flex-col gap-3 bg-surface p-6 sm:p-8">
              <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted">{p.pillar}</span>
              <span className="text-[clamp(2.25rem,4vw,3.25rem)] font-semibold leading-none tracking-[-0.04em] text-fg">
                <span className="marker">{p.value}</span>
              </span>
              <span className="max-w-[34ch] text-[15px] leading-snug text-fg-muted">{p.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
