import { Eyebrow } from "@/components/ui/Pill";
import { RevealText } from "@/components/ui/RevealText";

/** Top of inner pages: eyebrow, H1, lead. */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative pb-12 pt-[calc(var(--header-h)+4.5rem)] sm:pb-16 sm:pt-[calc(var(--header-h)+6rem)]">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-6 px-5 sm:px-8">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <RevealText
          as="h1"
          immediate
          className="max-w-[20ch] text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.042em] text-fg"
        >
          {title}
        </RevealText>
        {lead && <p className="max-w-[60ch] text-[17px] leading-relaxed text-fg-muted sm:text-lg">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
