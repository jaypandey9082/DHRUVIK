import { process } from "@/content/site";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className="relative py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <SectionHeading id="process-title" eyebrow={process.eyebrow} title={process.title} />

        <ol className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 lg:grid-cols-4">
          {process.steps.map((step, i) => (
            <li
              key={step.title}
              className="theme-fade relative flex flex-col gap-4 rounded-[var(--radius-card)] border border-border bg-surface p-7 shadow-[var(--shadow-card)] sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[13px] text-accent-label">{step.index}</span>
                <span className="rounded-full border border-border px-2.5 py-1 font-mono text-[11.5px] text-fg-muted">
                  {step.duration}
                </span>
              </div>
              <h3 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">{step.title}</h3>
              <p className="text-[15.5px] leading-relaxed text-fg-muted">{step.body}</p>
              {i < process.steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -right-3 top-1/2 hidden h-px w-6 bg-orange lg:block"
                />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
