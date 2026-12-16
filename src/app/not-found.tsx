import { ButtonLink } from "@/components/ui/Button";
import { TerminalCard } from "@/components/ui/TerminalCard";

export default function NotFound() {
  return (
    <section className="flex min-h-[80vh] items-center pt-[var(--header-h)]">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6">
          <p className="font-mono text-[13px] text-accent-label">404</p>
          <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.042em] text-fg">
            This page didn&rsquo;t make it into the <span className="accent-serif text-accent-text">system.</span>
          </h1>
          <p className="max-w-[46ch] text-[17px] leading-relaxed text-fg-muted">
            The link may be old or mistyped. Try the home page, or look at what we&rsquo;ve built.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/" size="lg">
              Go to the home page
            </ButtonLink>
            <ButtonLink href="/work" variant="secondary" size="lg" arrow>
              See our work
            </ButtonLink>
          </div>
        </div>
        <TerminalCard title="zsh">
          <p className="text-on-stage">
            <span className="text-term-green">$</span> curl dhruvik.co.in/this-page
          </p>
          <p className="mt-2 text-orange">404 Not Found</p>
          <p className="mt-2 text-on-stage-muted"># logged. no lead was lost.</p>
        </TerminalCard>
      </div>
    </section>
  );
}
