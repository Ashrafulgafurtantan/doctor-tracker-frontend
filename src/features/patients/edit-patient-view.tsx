"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBreadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorPanel } from "@/components/ui/state-panel";
import { useDeletePatient, usePatient, useUpdatePatient } from "@/features/patients/api";
import { ApiError, userMessage } from "@/lib/api/errors";
import type { DoctorSummary, Patient } from "@/lib/api/types";
import { AssignedDoctorsField } from "./assigned-doctors-field";
import { FormSkeleton, NotFoundPanel } from "./form-states";
import { PatientForm } from "./patient-form";
import { toPatientInput, valuesFromPatient } from "./patient-schema";

export function EditPatientView({ patientId }: { patientId: string }) {
  const patient = usePatient(patientId);
  const name = patient.data?.name;

  useBreadcrumbs([
    { label: "Patients", href: "/patients" },
    ...(name ? [{ label: name }] : []),
    { label: "Edit" },
  ]);

  const notFound = patient.error instanceof ApiError && patient.error.status === 404;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Edit patient"
        description={
          name
            ? `Update ${name}'s details, condition and assigned doctors.`
            : "Update the patient's details, condition and assigned doctors."
        }
      />
      {patient.isPending ? (
        <FormSkeleton />
      ) : notFound ? (
        <NotFoundPanel
          title="Patient not found"
          description="This patient may have been deleted, or the link is wrong."
          href="/patients"
          linkLabel="Back to patients"
        />
      ) : patient.isError ? (
        <ErrorPanel error={patient.error} onRetry={() => void patient.refetch()} />
      ) : (
        // Keyed by the record version so a refetch after saving starts from the stored values.
        <EditPatientForm key={patient.data.last_modified_time} patient={patient.data} />
      )}
    </div>
  );
}

const sameIds = (a: DoctorSummary[], b: DoctorSummary[]) =>
  a.length === b.length && a.every((doctor) => b.some((other) => other.id === doctor.id));

function EditPatientForm({ patient }: { patient: Patient }) {
  const router = useRouter();
  const update = useUpdatePatient(patient.id);
  const remove = useDeletePatient();
  const [doctors, setDoctors] = useState(patient.doctors);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const deletePatient = () =>
    remove.mutate(patient.id, { onSuccess: () => router.push("/patients") });

  return (
    <>
      <PatientForm
        initialValues={valuesFromPatient(patient)}
        submitLabel="Save changes"
        cancelHref="/patients"
        extraFields={["doctor_ids"]}
        extraDirty={!sameIds(doctors, patient.doctors)}
        onSubmit={async (data) => {
          await update.mutateAsync({
            ...toPatientInput(data, "edit"),
            doctor_ids: doctors.map((doctor) => doctor.id),
          });
          router.push("/patients");
        }}
        extra={(errors) => (
          <AssignedDoctorsField
            doctors={doctors}
            onChange={setDoctors}
            error={errors.doctor_ids}
            disabled={update.isPending}
          />
        )}
      />

      <section
        aria-labelledby="delete-patient-heading"
        className="flex max-w-(--layout-form-max) flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-surface p-6"
      >
        <div>
          <h2 id="delete-patient-heading" className="text-xl text-text">
            Delete patient
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Removes the patient from every list and from their doctors.
          </p>
        </div>
        <Button
          variant="danger"
          onClick={() => {
            remove.reset();
            setConfirmDelete(true);
          }}
        >
          <Trash2 aria-hidden size={16} strokeWidth={1.75} />
          Delete patient
        </Button>
      </section>

      <ConfirmDialog
        open={confirmDelete}
        title={`Delete ${patient.name}?`}
        description={`${patient.name} will be removed from the patient list and from every assigned doctor.`}
        confirmLabel="Delete patient"
        tone="danger"
        busy={remove.isPending}
        error={remove.isError ? userMessage(remove.error) : null}
        onConfirm={deletePatient}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
