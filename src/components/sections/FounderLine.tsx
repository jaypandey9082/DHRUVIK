import { founderLine, site } from "@/content/site";

export function FounderLine() {
  return (
    <section aria-label="From the founder" className="relative py-20 sm:py-28">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <figure className="mx-auto flex max-w-[880px] flex-col items-center gap-7 text-center">
          <blockquote className="text-[clamp(1.75rem,3.6vw,2.75rem)] font-medium leading-[1.15] tracking-[-0.03em] text-fg">
            <p>
              &ldquo;{founderLine.quoteLead}{" "}
              <span className="accent-serif text-accent-text">{founderLine.quoteAccent}</span>&rdquo;
            </p>
          </blockquote>
          <figcaption className="flex flex-col items-center gap-1 text-[15px]">
            <span className="font-semibold text-fg">{founderLine.name}</span>
            <span className="text-fg-muted">{founderLine.role}</span>
            <a
              href={site.founder.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 font-mono text-[12.5px] text-fg-2 underline decoration-fg/20 underline-offset-4 hover:text-fg"
            >
              {founderLine.linkLabel}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
