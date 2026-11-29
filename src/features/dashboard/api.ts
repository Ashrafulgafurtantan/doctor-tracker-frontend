"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api/client";
import type { DashboardSummary, DashboardTrends, TrendInterval } from "@/lib/api/types";

// Endpoints: backend/src/modules/dashboard/dashboard.openapi.ts. Metric definitions: ADR-028/029.

export function useDashboardSummary(top = 8) {
  return useQuery({
    queryKey: ["dashboard", "summary", top],
    queryFn: async ({ signal }) =>
      (await apiRequest<DashboardSummary>("/dashboard/summary", { query: { top }, signal })).data,
  });
}

export interface TrendsQuery {
  interval: TrendInterval;
  start_date?: string; // YYYY-MM-DD in `timezone`
  end_date?: string;
  timezone: string; // the browser's IANA zone (approved: no picker)
}

export function useDashboardTrends(query: TrendsQuery) {
  return useQuery({
    queryKey: ["dashboard", "trends", query],
    queryFn: async ({ signal }) =>
      (await apiRequest<DashboardTrends>("/dashboard/trends", { query: { ...query }, signal }))
        .data,
    placeholderData: keepPreviousData,
  });
}
