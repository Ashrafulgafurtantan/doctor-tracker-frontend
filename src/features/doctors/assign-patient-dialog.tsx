"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { ConditionBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { SearchInput } from "@/components/ui/search-input";
import { useAssignPatient, usePatients } from "@/features/patients/api";
import { userMessage } from "@/lib/api/errors";

interface AssignPatientDialogProps {
  doctorId: string;
  doctorName: string;
  onClose: () => void;
}

// Mounted only while open. Native modal <dialog>: focus containment, Escape and inert page.
export function AssignPatientDialog({ doctorId, doctorName, onClose }: AssignPatientDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  const patients = usePatients({ page: 1, limit: 8, search: search || undefined });
  const assign = useAssignPatient(doctorId);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [assignedIds, setAssignedIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const results = patients.data?.data ?? [];
  const total = patients.data?.meta?.total ?? results.length;

  const assignPatient = (patientId: string) => {
    setError(null);
    setAssigningId(patientId);
    assign.mutate(patientId, {
      onSuccess: () => setAssignedIds((ids) => [...ids, patientId]),
      onError: (cause) => setError(userMessage(cause)),
      onSettled: () => setAssigningId(null),
    });
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="assign-patient-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-full max-w-(--layout-dialog-max) rounded-lg border border-border bg-surface p-6 text-text shadow-dialog backdrop:bg-overlay"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="assign-patient-title" className="text-xl">
            Assign existing patient
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Add a patient who is already in the portal to {doctorName}’s list.
          </p>
        </div>
        <IconButton label="Close" onClick={onClose}>
          <X aria-hidden size={18} strokeWidth={1.75} />
        </IconButton>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        <SearchInput
          id="assign-patient-search"
          label="Search patients"
          placeholder="Search by name, phone or email"
          value={search}
          onChange={setSearch}
        />
        {error && <Alert tone="danger">{error}</Alert>}

        {patients.isPending ? (
          <ul aria-busy="true" aria-label="Loading patients" className="flex flex-col gap-2">
            {Array.from({ length: 4 }, (_, index) => (
              <li key={index} className="h-14 animate-pulse rounded-md bg-surface-subtle" />
            ))}
          </ul>
        ) : patients.isError ? (
          <Alert
            tone="danger"
            action={
              <Button size="compact" variant="secondary" onClick={() => void patients.refetch()}>
                Try again
              </Button>
            }
          >
            {userMessage(patients.error)}
          </Alert>
        ) : results.length === 0 ? (
          <p className="rounded-md bg-surface-subtle px-4 py-6 text-center text-sm text-text-secondary">
            {search ? "No patients match this search." : "There are no patients yet."}
          </p>
        ) : (
          <>
            <ul
              aria-label="Patients"
              aria-busy={patients.isPlaceholderData || undefined}
              className="flex flex-col divide-y divide-border rounded-md border border-border"
            >
              {results.map((patient) => {
                const assigned =
                  assignedIds.includes(patient.id) ||
                  patient.doctors.some((doctor) => doctor.id === doctorId);
                return (
                  <li
                    key={patient.id}
                    className="flex min-h-14 flex-wrap items-center justify-between gap-3 px-4 py-2"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-text">
                        {patient.name}
                      </span>
                      <ConditionBadge condition={patient.condition} />
                    </div>
                    {assigned ? (
                      <span className="inline-flex items-center gap-1 text-sm text-text-secondary">
                        <Check aria-hidden size={16} strokeWidth={1.75} />
                        Already assigned
                      </span>
                    ) : (
                      <Button
                        size="compact"
                        variant="secondary"
                        loading={assigningId === patient.id}
                        disabled={assigningId !== null && assigningId !== patient.id}
                        aria-label={`Assign ${patient.name}`}
                        onClick={() => assignPatient(patient.id)}
                      >
                        Assign
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
            {total > results.length && (
              <p className="text-xs text-text-secondary tabular-nums">
                Showing {results.length} of {total}. Search to narrow the list.
              </p>
            )}
          </>
        )}
      </div>

      <div className="mt-6 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Done
        </Button>
      </div>
    </dialog>
  );
}
