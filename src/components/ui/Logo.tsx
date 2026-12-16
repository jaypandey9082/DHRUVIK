import { cn } from "@/lib/utils";

/**
 * DHRUVIK logo (C1 "Circumpolar D"). Source of truth: dhruvik-brand/final/logo/.
 * Ink parts use currentColor so the mark follows the page tone (cream page / charcoal stage);
 * the pole dot is always orange.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" className={cn("size-7 shrink-0", className)}>
        <path fill="currentColor" d="M5 4h8v40H5Zm11.16 1.206a20 20 0 1 1 0 37.588l2.736-7.518a12 12 0 1 0 0-22.552Z" />
        <path fill="var(--orange)" d="M20 24a3 3 0 1 1 6 0 3 3 0 1 1-6 0" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 11.278 87.208 19.722" aria-hidden="true" focusable="false" className={cn("h-[18px] w-auto", className)}>
        <path fill="currentColor" d="M6.447 30.296q-1.676 0-2.896-.838t-1.885-2.391T1 23.419t.666-3.648q.665-1.553 1.898-2.391t2.883-.838q1.381 0 2.428.567 1.048.567 1.59 1.602V12.5h3.155V30h-3.007l-.074-1.947q-.542 1.06-1.627 1.651-1.084.592-2.465.592m.962-2.564q.986 0 1.663-.493.678-.493 1.036-1.466.357-.974.357-2.354 0-1.405-.357-2.366-.358-.961-1.036-1.454-.677-.493-1.663-.493-1.43 0-2.28 1.146-.851 1.146-.851 3.167 0 1.972.851 3.143.85 1.17 2.28 1.17M16.381 30V12.5h3.154v7.345h-.394q.197-1.134.789-1.861.591-.727 1.454-1.084t1.898-.358q1.454 0 2.452.629.999.628 1.504 1.762t.505 2.613V30h-3.155v-7.69q0-1.602-.542-2.403t-1.701-.801q-1.281 0-2.045.838-.765.838-.765 2.44V30Zm14.098 0V16.838h2.958l.123 3.648-.271-.049q.296-1.898 1.121-2.749.826-.85 2.256-.85h1.208v2.711h-1.233q-1.01 0-1.676.296t-.998.924q-.333.629-.333 1.639V30Zm13.729.296q-1.996 0-3.167-1.319t-1.171-3.66v-8.479h3.155v7.69q0 1.652.554 2.428.555.776 1.689.776 1.282 0 1.984-.85t.702-2.477v-7.567h3.155V30h-2.883l-.074-3.623.394.123q-.296 1.873-1.405 2.835-1.109.961-2.933.961M57.395 30l-4.807-13.162h3.328l3.352 9.982 3.352-9.982h3.327L61.141 30Zm10.253 0V16.838h3.155V30Zm5.94 0V12.5h3.155v10.278l5.398-5.94h3.894l-5.151 5.472L86.208 30h-3.549l-3.845-5.817-2.071 2.194V30Z" />
        <path fill="var(--orange)" d="M67.522 13.683a1.704 1.704 0 1 1 3.407 0 1.704 1.704 0 1 1-3.407 0" />
    </svg>
  );
}

export function Logo({
  variant = "full",
  className,
}: {
  variant?: "full" | "mark";
  className?: string;
}) {
  if (variant === "mark") {
    return (
      <span className={cn("inline-flex text-fg", className)} role="img" aria-label="DHRUVIK">
        <LogoMark />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2 text-fg", className)} role="img" aria-label="DHRUVIK">
      <LogoMark className="size-7" />
      <Wordmark className="h-[19px] translate-y-[1px]" />
    </span>
  );
}
