"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useBreadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ApiError, userMessage } from "@/lib/api/errors";
import type { Doctor } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import { useDeleteDoctor, useDoctor } from "./api";
import { DoctorLoadError, PanelSkeleton } from "./doctor-states";
import { DoctorPatients } from "./doctor-patients";
import { LinkButton } from "./link-button";

export function DoctorDetails({ doctorId }: { doctorId: string }) {
  const query = useDoctor(doctorId);
  const doctor = query.data;

  useBreadcrumbs([
    { label: "Doctors", href: "/doctors" },
    ...(doctor ? [{ label: doctor.name }] : []),
  ]);

  // Data first: after a delete the refetch fails with 404, but the page is leaving anyway.
  if (doctor) return <DoctorView doctor={doctor} />;
  if (query.isError) {
    return <DoctorLoadError error={query.error} onRetry={() => void query.refetch()} />;
  }
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <div className="h-8 w-64 max-w-full animate-pulse rounded-sm bg-surface-subtle" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded-sm bg-surface-subtle" />
      </div>
      <PanelSkeleton />
    </div>
  );
}

function DoctorView({ doctor }: { doctor: Doctor }) {
  const router = useRouter();
  const remove = useDeleteDoctor();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const deleteError =
    remove.error instanceof ApiError && remove.error.status === 409
      ? remove.error.message
      : remove.error
        ? userMessage(remove.error)
        : null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-3xl break-words text-text">{doctor.name}</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {doctor.specialization} · {doctor.hospital}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 max-sm:w-full">
          <LinkButton href={`/doctors/${doctor.id}/edit`} className="max-sm:flex-1">
            <Pencil aria-hidden size={16} strokeWidth={1.75} />
            Edit
          </LinkButton>
          <Button
            variant="danger"
            className="max-sm:flex-1"
            onClick={() => {
              remove.reset();
              setConfirmDelete(true);
            }}
          >
            <Trash2 aria-hidden size={16} strokeWidth={1.75} />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <InfoSection title="Contact">
          <InfoRow label="Phone">
            <a
              href={`tel:${doctor.phone.replace(/[^\d+]/g, "")}`}
              className="text-primary tabular-nums hover:underline"
            >
              {doctor.phone}
            </a>
          </InfoRow>
          <InfoRow label="Email">
            <a href={`mailto:${doctor.email}`} className="break-all text-primary hover:underline">
              {doctor.email}
            </a>
          </InfoRow>
        </InfoSection>
        <InfoSection title="Record">
          <InfoRow label="Added">
            <span className="tabular-nums">{formatDate(doctor.create_time)}</span>
          </InfoRow>
          <InfoRow label="Active patients">
            <span className="tabular-nums">{doctor.patient_count}</span>
          </InfoRow>
        </InfoSection>
      </div>

      <DoctorPatients doctorId={doctor.id} doctorName={doctor.name} />

      {confirmDelete && (
        <ConfirmDialog
          open
          tone="danger"
          title={`Delete ${doctor.name}?`}
          description="The doctor is removed from the portal. This cannot be undone from here."
          confirmLabel="Delete doctor"
          busy={remove.isPending}
          error={deleteError}
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() =>
            remove.mutate(doctor.id, { onSuccess: () => router.replace("/doctors") })
          }
        />
      )}
    </div>
  );
}

function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={`info-${title}`}
      className="rounded-lg border border-border bg-surface p-6"
    >
      <h2 id={`info-${title}`} className="text-xl text-text">
        {title}
      </h2>
      <dl className="mt-4 flex flex-col gap-3">{children}</dl>
    </section>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-3 gap-4 text-sm">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="col-span-2 min-w-0 text-text">{children}</dd>
    </div>
  );
}
