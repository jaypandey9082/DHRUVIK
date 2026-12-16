import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "whatsapp" | "ghost";
type Size = "md" | "lg";

const base =
  "group inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[background-color,color,border-color,transform,box-shadow] duration-200 ease-out active:translate-y-px disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-fg text-bg hover:bg-fg-2 shadow-[0_6px_20px_-10px_rgba(20,20,20,0.6)]",
  secondary:
    "border border-fg/20 text-fg hover:border-fg/50 hover:bg-fg/[0.04]",
  whatsapp:
    "bg-fg text-bg hover:bg-fg-2 shadow-[0_6px_20px_-10px_rgba(20,20,20,0.6)]",
  ghost: "text-fg hover:text-accent-text",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-[15px]",
  lg: "h-13 px-6 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], variant === "ghost" ? "h-auto px-0" : sizes[size], className);
}

function GreenDot() {
  return (
    <span aria-hidden="true" className="relative flex size-2">
      <span className="absolute inline-flex size-full rounded-full bg-term-green opacity-60 motion-safe:animate-ping [animation-duration:2.4s]" />
      <span className="relative inline-flex size-2 rounded-full bg-term-green" />
    </span>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  external,
  arrow,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Opens in a new tab with an outbound arrow. */
  external?: boolean;
  /** Show a trailing arrow. */
  arrow?: boolean;
}) {
  const content = (
    <>
      {variant === "whatsapp" && <GreenDot />}
      <span>{children}</span>
      {external && variant !== "whatsapp" && (
        <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      )}
      {arrow && !external && (
        <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
      )}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </>
  );

  const cls = buttonClasses(variant, size, className);

  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={cls}>
      {content}
    </Link>
  );
}
