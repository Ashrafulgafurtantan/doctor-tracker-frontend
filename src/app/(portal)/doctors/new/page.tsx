import type { Metadata } from "next";
import { NewDoctorView } from "@/features/doctors/doctor-editor";

export const metadata: Metadata = { title: "Add doctor" };

export default function NewDoctorPage() {
  return <NewDoctorView />;
}
