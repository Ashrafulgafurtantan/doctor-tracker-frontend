import type { Metadata } from "next";
import { Suspense } from "react";
import { EditDoctorView } from "@/features/doctors/doctor-editor";

export const metadata: Metadata = { title: "Edit doctor" };

// Route params are request data under Cache Components, so they are read inside Suspense.
export default function EditDoctorPage({ params }: PageProps<"/doctors/[doctorId]/edit">) {
  return (
    <Suspense>
      <EditDoctor params={params} />
    </Suspense>
  );
}

async function EditDoctor({ params }: { params: Promise<{ doctorId: string }> }) {
  const { doctorId } = await params;
  return <EditDoctorView doctorId={doctorId} />;
}
