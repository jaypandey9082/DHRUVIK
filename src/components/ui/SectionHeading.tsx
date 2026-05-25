import { cn } from "@/lib/utils";

type HeadingSize = "display" | "section" | "card";

const sizeClasses: Record<HeadingSize, string> = {
  display:
    "text-[clamp(36px,8vw,72px)] font-extrabold tracking-[-0.04em] leading-[1.05] text-balance",
  section:
    "text-[32px] md:text-[48px] font-bold tracking-[-0.03em] leading-[1.10] text-balance [font-feature-settings:'ss01','cv01']",
  card:
    "text-[18px] md:text-[22px] font-semibold tracking-[-0.02em] leading-[1.10] text-balance",
};

interface SectionHeadingProps {
  children: React.ReactNode;
  size?: HeadingSize;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

export function SectionHeading({
  children,
  size = "section",
  className,
  as: Component = size === "display" ? "h1" : size === "section" ? "h2" : "h3",
}: SectionHeadingProps) {
  return (
    <Component
      className={cn("text-text-primary", sizeClasses[size], className)}
    >
      {children}
    </Component>
  );
}
