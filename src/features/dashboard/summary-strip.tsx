import type { DashboardSummary } from "@/lib/api/types";
import { formatCount } from "./chart-utils";

const averageFormat = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

// One panel, one key figure (Total patients); the other two metrics are deliberately smaller.
export function SummaryStrip({ summary }: { summary: DashboardSummary }) {
  return (
    <section
      aria-label="Summary"
      className="grid gap-6 rounded-lg border border-border bg-surface p-6 md:grid-cols-3"
    >
      <div>
        <p className="text-sm text-text-secondary">Total patients</p>
        <p className="mt-2 font-heading text-4xl text-text tabular-nums">
          {formatCount(summary.total_patients)}
        </p>
      </div>
      <SecondaryMetric
        label="Total doctors"
        value={summary.total_doctors}
        note={
          summary.total_doctors > 0
            ? `Average ${averageFormat.format(summary.average_patients_per_doctor)} patients per doctor`
            : undefined
        }
      />
      <SecondaryMetric
        label="Unassigned patients"
        value={summary.unassigned_patients}
        note="Not linked to any doctor"
      />
    </section>
  );
}

function SecondaryMetric({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="border-border max-md:border-t max-md:pt-6 md:border-l md:pl-6">
      <p className="text-sm text-text-secondary">{label}</p>
      <p className="mt-2 text-2xl text-text tabular-nums">{formatCount(value)}</p>
      {note && <p className="mt-1 text-xs text-text-secondary">{note}</p>}
    </div>
  );
}

export function SummaryStripSkeleton() {
  return (
    <div
      aria-hidden
      className="grid gap-6 rounded-lg border border-border bg-surface p-6 md:grid-cols-3"
    >
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3">
          <div className="h-4 w-28 animate-pulse rounded-sm bg-surface-subtle" />
          <div className="h-10 w-20 animate-pulse rounded-sm bg-surface-subtle" />
        </div>
      ))}
    </div>
  );
}
