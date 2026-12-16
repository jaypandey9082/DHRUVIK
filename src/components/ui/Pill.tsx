import { cn } from "@/lib/utils";

/** Banner-style pills: filled (black with ✦) or outlined. */
export function Pill({
  children,
  variant = "outline",
  className,
}: {
  children: React.ReactNode;
  variant?: "filled" | "outline" | "mono";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full text-[13px] leading-none",
        variant === "filled" && "bg-fg px-3.5 py-2 font-medium text-bg",
        variant === "outline" && "border border-fg/15 px-3.5 py-2 text-fg-2",
        variant === "mono" &&
          "border border-border bg-surface-2 px-2.5 py-1.5 font-mono text-[12px] tracking-tight text-fg-2",
        className,
      )}
    >
      {variant === "filled" && (
        <span aria-hidden="true" className="text-orange">
          ✦
        </span>
      )}
      {children}
    </span>
  );
}

/** Small mono label above section headings. */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.14em] text-fg-muted",
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-orange" />
      {children}
    </p>
  );
}
