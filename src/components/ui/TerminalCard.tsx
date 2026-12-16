import { cn } from "@/lib/utils";

/** Dark terminal card with mac traffic-light dots, as on the founder banner. */
export function TerminalCard({
  title,
  children,
  className,
  bodyClassName,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={cn("terminal overflow-hidden", className)}>
      <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3">
        <span aria-hidden="true" className="size-3 rounded-full bg-[#ff5f57]" />
        <span aria-hidden="true" className="size-3 rounded-full bg-[#febc2e]" />
        <span aria-hidden="true" className="size-3 rounded-full bg-[#28c840]" />
        {title && (
          <span className="ml-2 truncate font-mono text-[12px] text-on-stage-muted">{title}</span>
        )}
      </div>
      <div className={cn("p-5 font-mono text-[13px] leading-relaxed", bodyClassName)}>{children}</div>
    </div>
  );
}
