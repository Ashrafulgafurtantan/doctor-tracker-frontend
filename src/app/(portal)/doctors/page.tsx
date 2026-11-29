import type { Metadata } from "next";
import { Suspense } from "react";
import { DoctorsList } from "@/features/doctors/doctors-list";

export const metadata: Metadata = { title: "Doctors" };

// DoctorsList keeps its filters in the URL (useSearchParams), which needs a Suspense boundary
// under Cache Components.
export default function DoctorsPage() {
  return (
    <Suspense>
      <DoctorsList />
    </Suspense>
  );
}
