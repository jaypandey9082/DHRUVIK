"use client";

import { useSearchParams } from "next/navigation";
import { PROBLEM_BY_SLUG } from "@/content/problems";
import { auditPage } from "@/content/site";
import { ContactForm } from "./ContactForm";

/** Turns ?problem=<slug> (from the problem picker) into a prefilled line. */
function problemText(slug: string | null): { label: string; text: string } | null {
  if (!slug) return null;
  const p = PROBLEM_BY_SLUG[slug];
  if (p) return { label: p.problem, text: `${p.problem}. You suggested: ${p.name}.` };
  // Unknown slug: keep it readable but never trust it as markup or a long string.
  const clean = slug.replace(/[^a-z0-9-]/gi, "").replace(/-+/g, " ").trim().slice(0, 80);
  return clean ? { label: clean, text: `${clean[0].toUpperCase()}${clean.slice(1)}.` } : null;
}

/**
 * Audit enquiry form. Reads ?problem= from the URL and prefills
 * "What do you want to fix?". Wrap in <Suspense> (uses useSearchParams).
 */
export function AuditForm() {
  const params = useSearchParams();
  const picked = problemText(params.get("problem"));

  return (
    <div className="flex flex-col gap-6">
      {picked && (
        <p className="rounded-xl border border-border bg-surface-2 p-4 text-[15px] leading-relaxed text-fg-2">
          <span className="text-fg-muted">{auditPage.pickedProblem}</span>{" "}
          <span className="font-medium text-fg">{picked.label}</span>
        </p>
      )}
      <ContactForm key={picked?.text ?? "none"} source="audit" initialProblem={picked?.text} />
    </div>
  );
}
