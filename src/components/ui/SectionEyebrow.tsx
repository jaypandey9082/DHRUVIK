import { cn } from "@/lib/utils";

interface SectionEyebrowProps {
  children: React.ReactNode;
  className?: string;
  showBar?: boolean;
}

export function SectionEyebrow({
  children,
  className,
  showBar = true,
}: SectionEyebrowProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      {showBar && (
        <span
          className="inline-block h-[8px] w-[1px] bg-accent"
          aria-hidden="true"
        />
      )}
      <span className="text-[11px] font-medium uppercase tracking-[0.14em] leading-none text-accent">
        {children}
      </span>
    </div>
  );
}
