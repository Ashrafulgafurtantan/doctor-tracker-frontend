"use client";

import { CircleAlert, Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { useDoctors } from "@/features/doctors/api";
import type { DoctorSummary } from "@/lib/api/types";

// Backend limit: doctor_ids accepts at most 20 ids.
export const MAX_ASSIGNED_DOCTORS = 20;

interface AssignedDoctorsFieldProps {
  doctors: DoctorSummary[];
  onChange: (doctors: DoctorSummary[]) => void;
  error?: string;
  disabled?: boolean;
}

export function AssignedDoctorsField({
  doctors,
  onChange,
  error,
  disabled = false,
}: AssignedDoctorsFieldProps) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const results = useDoctors({ page: 1, limit: 100, search: search || undefined });

  const assignedIds = new Set(doctors.map((doctor) => doctor.id));
  const available = (results.data?.data ?? []).filter((doctor) => !assignedIds.has(doctor.id));
  const atLimit = doctors.length >= MAX_ASSIGNED_DOCTORS;

  const add = () => {
    const doctor = available.find((candidate) => candidate.id === selectedId);
    if (!doctor) return;
    onChange([
      ...doctors,
      { id: doctor.id, name: doctor.name, specialization: doctor.specialization },
    ]);
    setSelectedId("");
  };

  const placeholder = results.isPending
    ? "Loading doctors…"
    : results.isError
      ? "Couldn't load doctors"
      : available.length === 0
        ? "No matching doctors"
        : "Choose a doctor";

  return (
    <fieldset
      className="flex flex-col gap-5"
      aria-describedby={error ? "assigned-doctors-error" : undefined}
    >
      <legend className="mb-5 text-xl text-text">Assigned doctors</legend>

      {doctors.length === 0 ? (
        <p className="text-sm text-text-secondary">
          No doctors assigned. The patient stays on record as unassigned.
        </p>
      ) : (
        <ul aria-label="Assigned doctors" className="flex flex-wrap gap-2">
          {doctors.map((doctor) => (
            <li
              key={doctor.id}
              className="inline-flex min-h-9 items-center gap-2 rounded-md border border-border bg-surface-subtle py-1 pr-1 pl-3 text-sm"
            >
              <span>
                <span className="font-semibold text-text">{doctor.name}</span>
                <span className="text-text-secondary"> · {doctor.specialization}</span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${doctor.name}`}
                title={`Remove ${doctor.name}`}
                disabled={disabled}
                onClick={() => onChange(doctors.filter((item) => item.id !== doctor.id))}
                className="grid size-7 place-items-center rounded-control text-text-secondary transition-[background-color,color] duration-150 hover:bg-surface hover:text-danger disabled:opacity-60"
              >
                <X aria-hidden size={16} strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p id="assigned-doctors-error" className="flex items-center gap-1 text-xs text-danger">
          <CircleAlert aria-hidden size={14} strokeWidth={1.75} />
          {error}
        </p>
      )}

      {atLimit ? (
        <p className="text-xs text-text-secondary">
          A patient can have up to {MAX_ASSIGNED_DOCTORS} doctors. Remove one to add another.
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold text-text">Add doctor</p>
          {/* Enter in the search box must not submit the surrounding patient form. */}
          <div
            className="flex flex-col gap-3 md:flex-row md:items-end"
            onKeyDown={(event) => {
              if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
                event.preventDefault();
              }
            }}
          >
            <SearchInput
              id="assigned-doctor-search"
              label="Search doctors by name"
              placeholder="Search doctors"
              value={search}
              onChange={setSearch}
            />
            <Select
              id="assigned-doctor-select"
              label="Doctor to add"
              hideLabel
              placeholder={placeholder}
              options={available.map((doctor) => ({
                value: doctor.id,
                label: `${doctor.name} (${doctor.specialization})`,
              }))}
              value={selectedId}
              disabled={disabled || available.length === 0}
              onChange={(event) => setSelectedId(event.target.value)}
              className="min-w-0 flex-1"
            />
            <Button variant="secondary" disabled={disabled || !selectedId} onClick={add}>
              <Plus aria-hidden size={16} strokeWidth={1.75} />
              Add
            </Button>
          </div>
        </div>
      )}
    </fieldset>
  );
}
