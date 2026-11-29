"use client";

import { PageHeader } from "@/components/layout/page-header";
import { ErrorPanel } from "@/components/ui/state-panel";
import { useDashboardSummary } from "./api";
import { ConditionDistribution } from "./condition-distribution";
import { PatientsPerDoctor } from "./patients-per-doctor";
import { SummaryStrip, SummaryStripSkeleton } from "./summary-strip";
import { TrendsPanel } from "./trends-panel";

export const TOP_DOCTORS = 8;

export function DashboardView() {
  const summary = useDashboardSummary(TOP_DOCTORS);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        description="How many doctors and patients you manage, how patients are spread, and how that is changing."
      />

      {summary.data ? (
        <>
          <SummaryStrip summary={summary.data} />
          <div className="grid gap-6 lg:grid-cols-2">
            <PatientsPerDoctor rows={summary.data.patients_per_doctor} limit={TOP_DOCTORS} />
            <ConditionDistribution counts={summary.data.patients_by_condition} />
          </div>
        </>
      ) : summary.error ? (
        <ErrorPanel error={summary.error} onRetry={() => void summary.refetch()} />
      ) : (
        <div aria-busy className="flex flex-col gap-6">
          <span className="sr-only">Loading summary</span>
          <SummaryStripSkeleton />
          <div aria-hidden className="grid gap-6 lg:grid-cols-2">
            <div className="h-80 animate-pulse rounded-lg border border-border bg-surface" />
            <div className="h-80 animate-pulse rounded-lg border border-border bg-surface" />
          </div>
        </div>
      )}

      <TrendsPanel />
    </div>
  );
}
