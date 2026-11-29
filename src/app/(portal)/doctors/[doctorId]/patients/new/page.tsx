import type { Metadata } from "next";
import { Suspense } from "react";
import { NewPatientView } from "@/features/patients/new-patient-view";

export const metadata: Metadata = { title: "Add patient" };

// Params are URL data, so they are read inside the Suspense boundary (partial prefetching).
async function NewPatientRoute({ params }: { params: Promise<{ doctorId: string }> }) {
  const { doctorId } = await params;
  return <NewPatientView doctorId={doctorId} />;
}

export default function NewPatientPage({ params }: PageProps<"/doctors/[doctorId]/patients/new">) {
  return (
    <Suspense>
      <NewPatientRoute params={params} />
    </Suspense>
  );
}
