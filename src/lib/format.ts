const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

// ISO date-time (create_time) or YYYY-MM-DD -> "29 Nov 2026" in the admin's time zone.
export function formatDate(value: string): string {
  const date = value.length === 10 ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
}

// Whole years between a YYYY-MM-DD birth date and today.
export function ageFrom(dateOfBirth: string, today = new Date()): number {
  const [y, m, d] = dateOfBirth.split("-").map(Number) as [number, number, number];
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d)) age -= 1;
  return age;
}

// Start of a local calendar day as an ISO date-time with offset, for the API's date filters
// (ADR-023), so "from 1 Nov" means 1 Nov in the admin's time zone.
export function localDayStart(date: string): string {
  return new Date(`${date}T00:00:00`).toISOString();
}

export function localDayEnd(date: string): string {
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() + 1);
  return next.toISOString();
}

export const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
