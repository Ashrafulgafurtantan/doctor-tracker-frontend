"use client";

import { Pencil, SearchX, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, SkeletonRows, Td, Th, Tr } from "@/components/ui/data-table";
import { IconButton } from "@/components/ui/icon-button";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { ErrorPanel, StatePanel } from "@/components/ui/state-panel";
import { ConditionBadge } from "@/components/ui/badge";
import { useDoctors } from "@/features/doctors/api";
import { useDeletePatient, usePatients, type PatientListQuery } from "@/features/patients/api";
import { userMessage } from "@/lib/api/errors";
import { formatDate, localDayEnd, localDayStart } from "@/lib/format";
import {
  CONDITION_LABELS,
  GENDER_LABELS,
  GENDERS,
  PATIENT_CONDITIONS,
  type Gender,
  type Patient,
  type PatientCondition,
} from "@/lib/api/types";
import { useListParams } from "@/lib/use-list-params";
import { secondaryLinkClass } from "./form-states";

const FILTER_KEYS = [
  "search",
  "condition",
  "doctor_id",
  "gender",
  "start_date",
  "end_date",
  "sort_by",
  "sort_order",
] as const;

const SORT_OPTIONS = [
  { value: "create_time:desc", label: "Newest first" },
  { value: "create_time:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
];

const CONDITION_OPTIONS = PATIENT_CONDITIONS.map((value) => ({
  value,
  label: CONDITION_LABELS[value],
}));
const GENDER_OPTIONS = GENDERS.map((value) => ({ value, label: GENDER_LABELS[value] }));

const isCondition = (value: string): value is PatientCondition =>
  (PATIENT_CONDITIONS as readonly string[]).includes(value);
const isGender = (value: string): value is Gender => (GENDERS as readonly string[]).includes(value);
const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export function PatientsList() {
  const { values, page, update, hasFilters } = useListParams(FILTER_KEYS);
  const sortBy = values.sort_by === "name" ? "name" : "create_time";
  const sortOrder = values.sort_order === "asc" ? "asc" : "desc";

  const query: PatientListQuery = {
    page,
    search: values.search || undefined,
    condition: isCondition(values.condition) ? values.condition : undefined,
    gender: isGender(values.gender) ? values.gender : undefined,
    doctor_id: values.doctor_id || undefined,
    start_date: isIsoDate(values.start_date) ? localDayStart(values.start_date) : undefined,
    end_date: isIsoDate(values.end_date) ? localDayEnd(values.end_date) : undefined,
    sort_by: sortBy,
    sort_order: sortOrder,
  };
  const patients = usePatients(query);
  const doctors = useDoctors({ page: 1, limit: 100, sort_by: "name", sort_order: "asc" });

  // The target outlives `open` so the dialog text doesn't change while it fades out.
  const [pendingDelete, setPendingDelete] = useState<Patient | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const remove = useDeletePatient();

  const meta = patients.data?.meta;
  const rows = patients.data?.data ?? [];

  // Deleting the last row of the last page leaves an empty page: step back to the new last page.
  useEffect(() => {
    if (meta && meta.total > 0 && page > meta.total_pages) update({ page: meta.total_pages });
  }, [meta, page, update]);

  const clearFilters = () =>
    update({ search: "", condition: "", doctor_id: "", gender: "", start_date: "", end_date: "" });

  const confirmDelete = () => {
    if (!pendingDelete) return;
    remove.mutate(pendingDelete.id, { onSuccess: () => setDeleteOpen(false) });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4" role="search" aria-label="Filter patients">
        <div className="flex flex-wrap items-end gap-3">
          <SearchInput
            id="patients-search"
            label="Search patients by name, email or phone"
            placeholder="Search name, email or phone"
            value={values.search}
            onChange={(search) => update({ search })}
          />
          <Select
            id="patients-condition"
            label="Condition"
            hideLabel
            placeholder="All conditions"
            options={CONDITION_OPTIONS}
            value={values.condition}
            onChange={(event) => update({ condition: event.target.value })}
            className="w-full sm:w-48"
          />
          <Select
            id="patients-doctor"
            label="Assigned doctor"
            hideLabel
            placeholder={doctors.isError ? "Doctors unavailable" : "All doctors"}
            options={(doctors.data?.data ?? []).map((doctor) => ({
              value: doctor.id,
              label: doctor.name,
            }))}
            value={values.doctor_id}
            onChange={(event) => update({ doctor_id: event.target.value })}
            className="w-full sm:w-56"
          />
          <Select
            id="patients-gender"
            label="Gender"
            hideLabel
            placeholder="All genders"
            options={GENDER_OPTIONS}
            value={values.gender}
            onChange={(event) => update({ gender: event.target.value })}
            className="w-full sm:w-40"
          />
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <DateFilter
            id="patients-from"
            label="Added from"
            value={values.start_date}
            max={values.end_date || undefined}
            onChange={(start_date) => update({ start_date })}
          />
          <DateFilter
            id="patients-to"
            label="Added to"
            value={values.end_date}
            min={values.start_date || undefined}
            onChange={(end_date) => update({ end_date })}
          />
          <Select
            id="patients-sort"
            label="Sort by"
            hideLabel
            options={SORT_OPTIONS}
            value={`${sortBy}:${sortOrder}`}
            onChange={(event) => {
              const [sort_by = "", sort_order = ""] = event.target.value.split(":");
              const isDefault = sort_by === "create_time" && sort_order === "desc";
              update(isDefault ? { sort_by: "", sort_order: "" } : { sort_by, sort_order });
            }}
            className="w-full sm:w-48"
          />
          {hasFilters && (
            <Button variant="secondary" onClick={clearFilters} className="max-sm:w-full">
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {patients.isError ? (
        <ErrorPanel error={patients.error} onRetry={() => void patients.refetch()} />
      ) : meta && meta.total === 0 ? (
        hasFilters ? (
          <StatePanel
            icon={SearchX}
            title="No patients match these filters"
            description="Try a different search or remove some filters."
            action={
              <Button size="compact" variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <StatePanel
            icon={Users}
            title="No patients yet"
            description="Patients are added from a doctor's page. Open a doctor and choose Add patient."
            action={
              <Link href="/doctors" className={secondaryLinkClass}>
                Go to doctors
              </Link>
            }
          />
        )
      ) : (
        <div className="flex flex-col gap-4">
          <div
            aria-busy={patients.isFetching || undefined}
            className={`transition-opacity duration-150 ${patients.isPlaceholderData ? "opacity-60" : ""}`}
          >
            <DataTable caption="Patients">
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Condition</Th>
                  <Th>Assigned doctors</Th>
                  <Th>Phone</Th>
                  <Th>Added</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody>
                {patients.isPending ? (
                  <SkeletonRows columns={6} />
                ) : (
                  rows.map((patient) => (
                    <PatientRow
                      key={patient.id}
                      patient={patient}
                      onDelete={() => {
                        remove.reset();
                        setPendingDelete(patient);
                        setDeleteOpen(true);
                      }}
                    />
                  ))
                )}
              </tbody>
            </DataTable>
          </div>
          {meta && (
            <Pagination
              meta={meta}
              itemLabel="patients"
              onPageChange={(next) => update({ page: next })}
            />
          )}
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        title={pendingDelete ? `Delete ${pendingDelete.name}?` : "Delete patient?"}
        description={`${pendingDelete?.name ?? "This patient"} will be removed from the patient list and from every assigned doctor.`}
        confirmLabel="Delete patient"
        tone="danger"
        busy={remove.isPending}
        error={remove.isError ? userMessage(remove.error) : null}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
}

function PatientRow({ patient, onDelete }: { patient: Patient; onDelete: () => void }) {
  const editHref = `/patients/${patient.id}/edit`;
  const doctorNames = patient.doctors.map((doctor) => doctor.name).join(", ");
  return (
    <Tr>
      <Td>
        <Link
          href={editHref}
          className="text-sm font-semibold whitespace-nowrap text-text hover:text-primary hover:underline"
        >
          {patient.name}
        </Link>
      </Td>
      <Td>
        <ConditionBadge condition={patient.condition} />
      </Td>
      <Td>
        {doctorNames ? (
          <span className="block max-w-xs truncate" title={doctorNames}>
            {doctorNames}
          </span>
        ) : (
          <span className="text-text-muted">Unassigned</span>
        )}
      </Td>
      <Td className="whitespace-nowrap tabular-nums">{patient.phone}</Td>
      <Td className="whitespace-nowrap tabular-nums">{formatDate(patient.create_time)}</Td>
      <Td className="text-right">
        <div className="inline-flex gap-1">
          <Link
            href={editHref}
            aria-label={`Edit ${patient.name}`}
            title={`Edit ${patient.name}`}
            className="inline-flex size-9 items-center justify-center rounded-control text-text-secondary transition-[background-color,color] duration-150 hover:bg-surface-subtle hover:text-text"
          >
            <Pencil aria-hidden size={16} strokeWidth={1.75} />
          </Link>
          <IconButton
            label={`Delete ${patient.name}`}
            onClick={onDelete}
            className="hover:text-danger"
          >
            <Trash2 aria-hidden size={16} strokeWidth={1.75} />
          </IconButton>
        </div>
      </Td>
    </Tr>
  );
}

interface DateFilterProps {
  id: string;
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}

function DateFilter({ id, label, value, min, max, onChange }: DateFilterProps) {
  return (
    <div className="flex w-full flex-col gap-1 sm:w-auto">
      <label htmlFor={id} className="text-xs text-text-secondary">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-text transition-[border-color] duration-150 hover:border-text-muted sm:w-44"
      />
    </div>
  );
}
