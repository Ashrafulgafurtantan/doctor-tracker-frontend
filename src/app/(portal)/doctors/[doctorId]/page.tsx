import type { Metadata } from "next";
import { Suspense } from "react";
import { DoctorDetails } from "@/features/doctors/doctor-details";

export const metadata: Metadata = { title: "Doctor" };

// Route params are request data under Cache Components, so they are read inside Suspense.
export default function DoctorPage({ params }: PageProps<"/doctors/[doctorId]">) {
  return (
    <Suspense>
      <Doctor params={params} />
    </Suspense>
  );
}

async function Doctor({ params }: { params: Promise<{ doctorId: string }> }) {
  const { doctorId } = await params;
  return <DoctorDetails doctorId={doctorId} />;
}
