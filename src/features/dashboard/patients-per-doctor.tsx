import Link from "next/link";
import type { DashboardSummary } from "@/lib/api/types";
import { formatCount } from "./chart-utils";

type DoctorRow = DashboardSummary["patients_per_doctor"][number];

export function PatientsPerDoctor({ rows, limit }: { rows: DoctorRow[]; limit: number }) {
  const shown = rows.slice(0, limit);
  const max = Math.max(0, ...shown.map((r) => r.patient_count));

  return (
    <section
      aria-labelledby="patients-per-doctor-heading"
      className="rounded-lg border border-border bg-surface p-6"
    >
      <h2 id="patients-per-doctor-heading" className="text-xl text-text">
        Patients per doctor
      </h2>
      <p className="mt-1 text-sm text-text-secondary">
        Doctors with the most active patients (top {limit}).
      </p>

      {shown.length === 0 || max === 0 ? (
        <p className="mt-6 text-sm text-text-secondary">
          No doctor has patients yet. Patients appear here once they are linked to a doctor.
        </p>
      ) : (
        <ol className="mt-6 flex flex-col gap-4">
          {shown.map((row) => (
            <li key={row.doctor_id} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4">
                <div className="min-w-0">
                  <Link
                    href={`/doctors/${row.doctor_id}`}
                    className="block truncate text-sm font-semibold text-primary transition-colors duration-150 hover:text-primary-hover hover:underline"
                  >
                    {row.name}
                  </Link>
                  <p className="truncate text-xs text-text-secondary">{row.specialization}</p>
                </div>
                <span className="shrink-0 text-sm text-text tabular-nums">
                  {formatCount(row.patient_count)}
                  <span className="sr-only"> patients</span>
                </span>
              </div>
              <div aria-hidden className="h-2 rounded-sm bg-surface-subtle">
                <div
                  className="h-2 rounded-sm bg-primary"
                  style={{ width: `${(row.patient_count / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
