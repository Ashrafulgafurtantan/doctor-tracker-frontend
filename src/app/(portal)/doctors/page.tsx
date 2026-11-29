import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Doctors" };

// Shell placeholder: the doctors table is built in the doctors task.
export default function DoctorsPage() {
  return (
    <PageHeader
      title="Doctors"
      description="Find doctors, review their patients and keep their details current."
    />
  );
}
