"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ErrorPanel } from "@/components/ui/state-panel";
import { browserTimeZone } from "@/lib/format";
import type { DashboardTrends, TrendInterval } from "@/lib/api/types";
import { useDashboardTrends } from "./api";
import { formatBucketPeriod, formatCount, formatRangeDate, presetRange } from "./chart-utils";
import { doctorsLabel, patientsLabel, TrendsChart } from "./trends-chart";

const INTERVALS: { value: TrendInterval; label: string; range: string }[] = [
  { value: "day", label: "Day", range: "last 30 days" },
  { value: "week", label: "Week", range: "last 12 weeks" },
  { value: "month", label: "Month", range: "last 12 months" },
];

export function TrendsPanel() {
  const [interval, setTrendInterval] = useState<TrendInterval>("day");
  const [showTable, setShowTable] = useState(false);
  const query = useMemo(
    () => ({ interval, ...presetRange(interval), timezone: browserTimeZone() }),
    [interval],
  );
  const { data, error, isPending, isPlaceholderData, refetch } = useDashboardTrends(query);
  const rangeHint = INTERVALS.find((i) => i.value === interval)?.range;

  return (
    <section
      aria-labelledby="trends-heading"
      aria-busy={isPending || isPlaceholderData || undefined}
      className="rounded-lg border border-border bg-surface p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="trends-heading" className="text-xl text-text">
            New records over time
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            {data
              ? `${formatRangeDate(data.start_date)} – ${formatRangeDate(data.end_date)}, ${rangeHint}`
              : `Patients and doctors added, ${rangeHint}`}
          </p>
        </div>
        <div
          role="group"
          aria-label="Group by"
          className="inline-flex overflow-hidden rounded-md border border-border-strong"
        >
          {INTERVALS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={interval === option.value}
              onClick={() => setTrendInterval(option.value)}
              className={`h-9 border-border-strong px-3 text-sm font-semibold transition-colors duration-150 not-first:border-l ${
                interval === option.value
                  ? "bg-primary-soft text-primary"
                  : "bg-surface text-text-secondary hover:bg-surface-subtle hover:text-text"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {data ? (
          <TrendsBody
            trends={data}
            showTable={showTable}
            onToggleTable={() => setShowTable((v) => !v)}
            updating={isPlaceholderData}
          />
        ) : error ? (
          <ErrorPanel error={error} onRetry={() => void refetch()} />
        ) : (
          <div aria-hidden className="flex flex-col gap-4">
            <div className="h-7 w-64 max-w-full animate-pulse rounded-sm bg-surface-subtle" />
            <div className="h-60 animate-pulse rounded-sm bg-surface-subtle" />
          </div>
        )}
      </div>
    </section>
  );
}

function TrendsBody({
  trends,
  showTable,
  onToggleTable,
  updating,
}: {
  trends: DashboardTrends;
  showTable: boolean;
  onToggleTable: () => void;
  updating: boolean;
}) {
  const isEmpty = trends.buckets.every((b) => b.patients === 0 && b.doctors === 0);
  const range = `${formatRangeDate(trends.start_date)} to ${formatRangeDate(trends.end_date)}`;

  if (isEmpty) {
    return (
      <p className="text-sm text-text-secondary">
        No patients or doctors were added from {range}. New records will show here by the{" "}
        {trends.interval} they were created.
      </p>
    );
  }

  const label = `New records per ${trends.interval} from ${range}: ${patientsLabel(trends.totals.patients)} and ${doctorsLabel(trends.totals.doctors)} in total.`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <dl className="flex flex-wrap gap-8">
          <div>
            <dt className="text-sm text-text-secondary">New patients</dt>
            <dd className="text-2xl text-text tabular-nums">
              {formatCount(trends.totals.patients)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-text-secondary">New doctors</dt>
            <dd className="text-2xl text-text tabular-nums">
              {formatCount(trends.totals.doctors)}
            </dd>
          </div>
        </dl>
        {!showTable && (
          <ul aria-label="Legend" className="flex flex-wrap gap-4 text-xs text-text-secondary">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-3 rounded-sm bg-primary" />
              New patients (columns)
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="h-1 w-4 rounded-sm bg-info" />
              New doctors (line)
            </li>
          </ul>
        )}
      </div>

      {showTable ? <TrendsTable trends={trends} /> : <TrendsChart trends={trends} label={label} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button size="compact" variant="secondary" onClick={onToggleTable}>
          {showTable ? "Show as chart" : "Show as table"}
        </Button>
        {updating && <p className="text-xs text-text-secondary">Updating…</p>}
      </div>
    </div>
  );
}

function TrendsTable({ trends }: { trends: DashboardTrends }) {
  return (
    <div className="max-h-96 overflow-auto rounded-md border border-border">
      <table className="w-full text-sm">
        <caption className="sr-only">
          New patients and doctors per {trends.interval}, oldest first
        </caption>
        <thead className="sticky top-0 bg-surface-subtle">
          <tr>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold text-text-secondary"
            >
              {trends.interval === "day" ? "Day" : trends.interval === "week" ? "Week" : "Month"}
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-right text-xs font-semibold text-text-secondary"
            >
              New patients
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-right text-xs font-semibold text-text-secondary"
            >
              New doctors
            </th>
          </tr>
        </thead>
        <tbody>
          {trends.buckets.map((b) => (
            <tr key={b.period_start} className="border-t border-border">
              <th scope="row" className="px-4 py-3 text-left font-normal text-text">
                {formatBucketPeriod(b.period_start, trends.interval)}
              </th>
              <td className="px-4 py-3 text-right text-text tabular-nums">
                {formatCount(b.patients)}
              </td>
              <td className="px-4 py-3 text-right text-text tabular-nums">
                {formatCount(b.doctors)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
