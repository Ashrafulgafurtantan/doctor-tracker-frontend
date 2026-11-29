import {
  CONDITION_LABELS,
  PATIENT_CONDITIONS,
  type DashboardSummary,
  type PatientCondition,
} from "@/lib/api/types";
import { formatCount, percentOf } from "./chart-utils";

// Approved semantic mapping (same as ConditionBadge).
const CONDITION_FILL: Record<PatientCondition, string> = {
  stable: "bg-success",
  under_observation: "bg-warning",
  critical: "bg-danger",
  recovered: "bg-info",
};

export function ConditionDistribution({
  counts,
}: {
  counts: DashboardSummary["patients_by_condition"];
}) {
  const byCondition = new Map(counts.map((c) => [c.condition, c.count]));
  const rows = PATIENT_CONDITIONS.map((condition) => ({
    condition,
    count: byCondition.get(condition) ?? 0,
  }));
  const total = rows.reduce((sum, r) => sum + r.count, 0);

  return (
    <section
      aria-labelledby="condition-heading"
      className="rounded-lg border border-border bg-surface p-6"
    >
      <h2 id="condition-heading" className="text-xl text-text">
        Patients by condition
      </h2>
      <p className="mt-1 text-sm text-text-secondary">Current condition of active patients.</p>

      {total > 0 ? (
        <div aria-hidden className="mt-6 flex h-3 gap-1 overflow-hidden rounded-sm">
          {rows
            .filter((r) => r.count > 0)
            .map((r) => (
              <div
                key={r.condition}
                className={CONDITION_FILL[r.condition]}
                style={{ flex: `${r.count} 1 0%` }}
              />
            ))}
        </div>
      ) : (
        <p className="mt-6 text-sm text-text-secondary">No patients yet.</p>
      )}

      <ul aria-label="Condition breakdown" className="mt-6 flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.condition} className="flex items-center gap-3 text-sm">
            <span
              aria-hidden
              className={`size-3 shrink-0 rounded-sm ${CONDITION_FILL[r.condition]}`}
            />
            <span className="flex-1 text-text">{CONDITION_LABELS[r.condition]}</span>
            <span className="text-text tabular-nums">{formatCount(r.count)}</span>
            <span className="w-12 text-right text-text-secondary tabular-nums">
              {percentOf(r.count, total)}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
