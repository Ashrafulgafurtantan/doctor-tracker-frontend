import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PatientsList } from "@/features/patients/patients-list";

export const metadata: Metadata = { title: "Patients" };

// No "Add patient" here: the API creates patients under a doctor, from the doctor's page.
export default function PatientsPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Patients"
        description="Search patient records and keep their details and doctors up to date."
      />
      {/* The list reads its filters from the URL (useSearchParams). */}
      <Suspense>
        <PatientsList />
      </Suspense>
    </div>
  );
}
