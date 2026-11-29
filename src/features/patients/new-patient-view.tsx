"use client";

import { useRouter } from "next/navigation";
import { useBreadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorPanel } from "@/components/ui/state-panel";
import { useDoctor } from "@/features/doctors/api";
import { useCreatePatientForDoctor } from "@/features/patients/api";
import { ApiError } from "@/lib/api/errors";
import { FormSkeleton, NotFoundPanel } from "./form-states";
import { PatientForm } from "./patient-form";
import { EMPTY_PATIENT_VALUES, toPatientInput } from "./patient-schema";

export function NewPatientView({ doctorId }: { doctorId: string }) {
  const router = useRouter();
  const doctor = useDoctor(doctorId);
  const create = useCreatePatientForDoctor(doctorId);
  const doctorHref = `/doctors/${doctorId}`;

  useBreadcrumbs([
    { label: "Doctors", href: "/doctors" },
    ...(doctor.data ? [{ label: doctor.data.name, href: doctorHref }] : []),
    { label: "Add patient" },
  ]);

  const notFound = doctor.error instanceof ApiError && doctor.error.status === 404;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Add patient"
        description={
          doctor.data
            ? `The new patient will be assigned to ${doctor.data.name} (${doctor.data.specialization}).`
            : "The new patient will be assigned to this doctor."
        }
      />
      {doctor.isPending ? (
        <FormSkeleton />
      ) : notFound ? (
        <NotFoundPanel
          title="Doctor not found"
          description="Patients are added from a doctor's page, and this doctor no longer exists or the link is wrong."
          href="/doctors"
          linkLabel="Go to doctors"
        />
      ) : doctor.isError ? (
        <ErrorPanel error={doctor.error} onRetry={() => void doctor.refetch()} />
      ) : (
        <PatientForm
          initialValues={EMPTY_PATIENT_VALUES}
          submitLabel="Add patient"
          cancelHref={doctorHref}
          onSubmit={async (data) => {
            await create.mutateAsync(toPatientInput(data, "create"));
            router.push(doctorHref);
          }}
        />
      )}
    </div>
  );
}
