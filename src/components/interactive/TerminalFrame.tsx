import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Dark terminal card with mac traffic-light dots. Server-safe. */
export function TerminalFrame({
  title,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-white/[0.07] bg-[var(--stage)] text-[var(--on-stage)]",
        "shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_24px_60px_-24px_rgba(20,20,20,0.45)]",
        className,
      )}
    >
      <div className="flex h-10 items-center gap-3 border-b border-white/[0.06] bg-[var(--stage-2)]/60 px-4">
        <span className="flex shrink-0 gap-1.5" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-[#FF5F57]" />
          <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="size-2.5 rounded-full bg-[#28C840]" />
        </span>
        {title ? (
          <span className="min-w-0 flex-1 truncate text-center font-[family-name:var(--font-geist-mono)] text-[11px] tracking-wide text-[var(--on-stage-muted)]">
            {title}
          </span>
        ) : (
          <span className="flex-1" />
        )}
        <span className="flex shrink-0 items-center gap-2">{actions}</span>
      </div>
      <div className={cn("font-[family-name:var(--font-geist-mono)]", bodyClassName)}>{children}</div>
    </div>
  );
}
