import { cn } from "@/lib/utils";
import { Eyebrow } from "./Pill";
import { RevealText } from "./RevealText";

export function SectionHeading({
  eyebrow,
  title,
  lead,
  id,
  align = "left",
  className,
  as = "h2",
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** id for the heading, for aria-labelledby on the section. */
  id?: string;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <RevealText
        as={as}
        id={id}
        immediate={as === "h1"}
        className={cn(
          "max-w-[20ch] font-semibold tracking-[-0.035em] text-fg",
          as === "h1"
            ? "text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.02]"
            : "text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.05]",
        )}
      >
        {title}
      </RevealText>
      {lead && (
        <p className="max-w-[60ch] text-[17px] leading-relaxed text-fg-muted sm:text-lg">{lead}</p>
      )}
    </div>
  );
}
