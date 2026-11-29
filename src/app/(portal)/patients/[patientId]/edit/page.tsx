import type { Metadata } from "next";
import { Suspense } from "react";
import { EditPatientView } from "@/features/patients/edit-patient-view";

export const metadata: Metadata = { title: "Edit patient" };

// Params are URL data, so they are read inside the Suspense boundary (partial prefetching).
async function EditPatientRoute({ params }: { params: Promise<{ patientId: string }> }) {
  const { patientId } = await params;
  return <EditPatientView patientId={patientId} />;
}

export default function EditPatientPage({ params }: PageProps<"/patients/[patientId]/edit">) {
  return (
    <Suspense>
      <EditPatientRoute params={params} />
    </Suspense>
  );
}
