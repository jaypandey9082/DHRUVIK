"use client";

import { useSearchParams } from "next/navigation";
import { buildBlueprint, decodeSystem, INDUSTRY_BY_ID, selectedPains } from "@/content/configurator";
import { TerminalCard } from "@/components/ui/TerminalCard";

/**
 * On /audit?sys=<code>, shows the system the visitor built in the
 * configurator. Renders nothing when there is no valid code.
 * Wrap in <Suspense> (uses useSearchParams).
 */
export function AuditSystemSummary() {
  const params = useSearchParams();
  const code = params.get("sys");
  const state = code ? decodeSystem(code) : null;
  if (!state || !state.industry) return null;

  const industry = INDUSTRY_BY_ID[state.industry];
  const pains = selectedPains(state);
  const blueprint = buildBlueprint(state);

  return (
    <TerminalCard title="your-system.txt" className="w-full max-w-[560px]">
      <p className="text-on-stage-muted"># the system you built</p>
      <p className="mt-2 text-on-stage">
        <span className="text-term-green">business</span> {industry.label}
      </p>
      {pains.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1">
          {pains.map((p) => (
            <li key={p.id} className="text-on-stage">
              <span className="text-orange">→</span> {p.label}
            </li>
          ))}
        </ul>
      )}
      {blueprint.hoursPerMonth > 0 && (
        <p className="mt-3 text-on-stage-muted">
          rough estimate: ~{blueprint.hoursPerMonth} hours a month back. We&rsquo;ll check it on the call.
        </p>
      )}
    </TerminalCard>
  );
}
