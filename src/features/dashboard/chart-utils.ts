import type { TrendInterval } from "@/lib/api/types";

const numberFormat = new Intl.NumberFormat("en-GB");
const shortDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const shortMonth = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });
const longDay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const longMonth = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

export const formatCount = (value: number) => numberFormat.format(value);

// "YYYY-MM-DD" as a local calendar date (never parsed as UTC midnight).
export function parseLocalDate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

export function toLocalIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Presets: Day = last 30 days, Week = last 12 weeks (Monday weeks, ADR-029), Month = last 12
// months. Both ends inclusive, as local calendar days.
export function presetRange(
  interval: TrendInterval,
  today: Date = new Date(),
): { start_date: string; end_date: string } {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let start: Date;
  if (interval === "day") {
    start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 29);
  } else if (interval === "week") {
    const sinceMonday = (end.getDay() + 6) % 7;
    start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - sinceMonday - 7 * 11);
  } else {
    start = new Date(end.getFullYear(), end.getMonth() - 11, 1);
  }
  return { start_date: toLocalIsoDate(start), end_date: toLocalIsoDate(end) };
}

// Axis label: "29 Nov" for day/week buckets, "Nov 2026" for months.
export function formatBucketLabel(periodStart: string, interval: TrendInterval): string {
  const date = parseLocalDate(periodStart);
  return interval === "month" ? shortMonth.format(date) : shortDay.format(date);
}

// Tooltip and table label: "29 Nov 2026", "Week of 24 Nov 2026", "November 2026".
export function formatBucketPeriod(periodStart: string, interval: TrendInterval): string {
  const date = parseLocalDate(periodStart);
  if (interval === "month") return longMonth.format(date);
  const day = longDay.format(date);
  return interval === "week" ? `Week of ${day}` : day;
}

export const formatRangeDate = (value: string) => longDay.format(parseLocalDate(value));

function niceStep(raw: number): number {
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const nice = [1, 2, 5, 10].find((n) => n * magnitude >= raw) ?? 10;
  return Math.max(1, nice * magnitude);
}

// Round y-axis ticks from 0 for whole-number counts: 3 or 4 ticks, the top one >= max.
export function niceTicks(max: number): number[] {
  const step = niceStep(Math.max(max, 1) / 3);
  const intervals = Math.max(2, Math.ceil(max / step));
  return Array.from({ length: intervals + 1 }, (_, i) => i * step);
}

// Indexes of buckets that get an x-axis label, keeping at most `maxLabels` and always the most
// recent bucket, so labels never overlap.
export function labelIndexes(count: number, maxLabels: number): number[] {
  if (count <= 0) return [];
  const step = Math.max(1, Math.ceil(count / Math.max(1, maxLabels)));
  const indexes: number[] = [];
  for (let i = count - 1; i >= 0; i -= step) indexes.unshift(i);
  return indexes;
}

// Percent of a total, rounded to a whole number; 0 when the total is 0.
export function percentOf(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0;
}
