import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Patients" };

// Shell placeholder: the patients table is built in the patients task.
export default function PatientsPage() {
  return (
    <PageHeader
      title="Patients"
      description="Search patient records and keep their details and doctors up to date."
    />
  );
}
