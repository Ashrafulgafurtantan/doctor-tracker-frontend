"use client";

import { SearchX, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConditionBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataTable, SkeletonRows, Td, Th, Tr } from "@/components/ui/data-table";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { ErrorPanel, StatePanel } from "@/components/ui/state-panel";
import { useDoctorPatients, useUnassignPatient } from "@/features/patients/api";
import { userMessage } from "@/lib/api/errors";
import {
  CONDITION_LABELS,
  PATIENT_CONDITIONS,
  type Patient,
  type PatientCondition,
} from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { AssignPatientDialog } from "./assign-patient-dialog";
import { LinkButton } from "./link-button";

const CONDITION_OPTIONS = PATIENT_CONDITIONS.map((value) => ({
  value,
  label: CONDITION_LABELS[value],
}));

const COLUMNS = 5;

interface DoctorPatientsProps {
  doctorId: string;
  doctorName: string;
}

export function DoctorPatients({ doctorId, doctorName }: DoctorPatientsProps) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [condition, setCondition] = useState<PatientCondition | "">("");
  const [assignOpen, setAssignOpen] = useState(false);
  const [removing, setRemoving] = useState<Patient | null>(null);

  const patients = useDoctorPatients(doctorId, {
    page,
    search: search || undefined,
    condition: condition || undefined,
  });
  const unassign = useUnassignPatient(doctorId);

  const rows = patients.data?.data ?? [];
  const meta = patients.data?.meta;
  const filtered = Boolean(search || condition);

  const clearFilters = () => {
    setSearch("");
    setCondition("");
    setPage(1);
  };

  let body;
  if (patients.isPending) {
    body = (
      <DataTable caption={`Patients of ${doctorName} (loading)`}>
        <PatientsHead />
        <tbody>
          <SkeletonRows columns={COLUMNS} rows={3} />
        </tbody>
      </DataTable>
    );
  } else if (patients.isError) {
    body = <ErrorPanel error={patients.error} onRetry={() => void patients.refetch()} />;
  } else if (rows.length === 0) {
    body = filtered ? (
      <StatePanel
        icon={SearchX}
        title="No patients match these filters"
        action={
          <Button size="compact" variant="secondary" onClick={clearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <StatePanel
        icon={Users}
        title="No patients assigned yet"
        description="Add a new patient or assign one who is already in the portal."
      />
    );
  } else {
    body = (
      <div className="flex flex-col gap-4">
        <div aria-busy={patients.isPlaceholderData || undefined}>
          <DataTable caption={`Patients of ${doctorName}`}>
            <PatientsHead />
            <tbody>
              {rows.map((patient) => (
                <Tr key={patient.id}>
                  <Td className="min-w-48">
                    <Link
                      href={`/patients/${patient.id}/edit`}
                      className="text-sm font-semibold text-text hover:text-primary hover:underline"
                    >
                      {patient.name}
                    </Link>
                  </Td>
                  <Td>
                    <ConditionBadge condition={patient.condition} />
                  </Td>
                  <Td className="whitespace-nowrap tabular-nums">{patient.phone}</Td>
                  <Td className="whitespace-nowrap tabular-nums">
                    {formatDate(patient.create_time)}
                  </Td>
                  <Td className="text-right">
                    <Button
                      size="compact"
                      variant="secondary"
                      aria-label={`Remove ${patient.name} from this doctor`}
                      onClick={() => {
                        unassign.reset();
                        setRemoving(patient);
                      }}
                    >
                      Remove
                    </Button>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </DataTable>
        </div>
        {meta && <Pagination meta={meta} itemLabel="patients" onPageChange={setPage} />}
      </div>
    );
  }

  return (
    <section aria-labelledby="doctor-patients-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="doctor-patients-title" className="text-xl text-text">
          Patients
          {meta && (
            <span className="ml-2 text-md font-normal text-text-secondary tabular-nums">
              {meta.total}
            </span>
          )}
        </h2>
        <div className="flex flex-wrap gap-3 max-sm:w-full">
          <LinkButton
            href={`/doctors/${doctorId}/patients/new`}
            variant="primary"
            className="max-sm:flex-1"
          >
            Add patient
          </LinkButton>
          <Button variant="secondary" className="max-sm:flex-1" onClick={() => setAssignOpen(true)}>
            Assign existing patient
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <SearchInput
          id="doctor-patient-search"
          label="Search this doctor's patients"
          placeholder="Search name, phone or email"
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
        <Select
          id="doctor-patient-condition"
          label="Condition"
          hideLabel
          placeholder="All conditions"
          options={CONDITION_OPTIONS}
          value={condition}
          onChange={(event) => {
            setCondition(event.target.value as PatientCondition | "");
            setPage(1);
          }}
          className="w-full md:w-56"
        />
      </div>

      {body}

      {assignOpen && (
        <AssignPatientDialog
          doctorId={doctorId}
          doctorName={doctorName}
          onClose={() => setAssignOpen(false)}
        />
      )}

      {removing && (
        <ConfirmDialog
          open
          title={`Remove ${removing.name}?`}
          description={`This removes ${removing.name} from ${doctorName}’s list. The patient record stays and can be assigned again later.`}
          confirmLabel="Remove patient"
          tone="danger"
          busy={unassign.isPending}
          error={unassign.error ? userMessage(unassign.error) : null}
          onCancel={() => setRemoving(null)}
          onConfirm={() =>
            unassign.mutate(removing.id, {
              onSuccess: () => {
                setRemoving(null);
                // The last row of a page is gone: step back so the table is not empty.
                if (rows.length === 1 && page > 1) setPage(page - 1);
              },
            })
          }
        />
      )}
    </section>
  );
}

function PatientsHead() {
  return (
    <thead>
      <tr>
        <Th>Name</Th>
        <Th>Condition</Th>
        <Th>Phone</Th>
        <Th>Added</Th>
        <Th className="text-right">
          <span className="sr-only">Actions</span>
        </Th>
      </tr>
    </thead>
  );
}
