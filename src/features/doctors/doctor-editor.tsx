"use client";

import { PageHeader } from "@/components/layout/page-header";
import { useBreadcrumbs } from "@/components/layout/breadcrumbs";
import type { DoctorInput } from "@/lib/api/types";
import { useCreateDoctor, useDoctor, useUpdateDoctor } from "./api";
import { DoctorForm } from "./doctor-form";
import { DoctorLoadError, PanelSkeleton } from "./doctor-states";

export function NewDoctorView() {
  useBreadcrumbs([{ label: "Doctors", href: "/doctors" }, { label: "Add doctor" }]);
  const create = useCreateDoctor();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Add doctor"
        description="All fields are required. The email must not belong to another doctor."
      />
      <DoctorForm
        submitLabel="Save doctor"
        cancelHref="/doctors"
        onSubmit={(input) => create.mutateAsync(input as DoctorInput)}
      />
    </div>
  );
}

export function EditDoctorView({ doctorId }: { doctorId: string }) {
  const query = useDoctor(doctorId);
  const update = useUpdateDoctor(doctorId);
  const doctor = query.data;

  useBreadcrumbs(
    doctor
      ? [
          { label: "Doctors", href: "/doctors" },
          { label: doctor.name, href: `/doctors/${doctorId}` },
          { label: "Edit" },
        ]
      : [{ label: "Doctors", href: "/doctors" }, { label: "Edit" }],
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Edit doctor" description={doctor?.name} />
      {doctor ? (
        <DoctorForm
          // Remount with fresh values if a different doctor is loaded into the same page.
          key={doctor.id}
          initial={{
            name: doctor.name,
            specialization: doctor.specialization,
            hospital: doctor.hospital,
            phone: doctor.phone,
            email: doctor.email,
          }}
          submitLabel="Save changes"
          cancelHref={`/doctors/${doctorId}`}
          onSubmit={(input) => update.mutateAsync(input)}
        />
      ) : query.isError ? (
        <DoctorLoadError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <div className="max-w-(--layout-form-max)">
          <PanelSkeleton lines={5} />
        </div>
      )}
    </div>
  );
}
