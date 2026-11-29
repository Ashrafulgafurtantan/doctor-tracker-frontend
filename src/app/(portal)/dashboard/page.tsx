import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = { title: "Dashboard" };

// Shell placeholder: metrics and charts are built in the dashboard task.
export default function DashboardPage() {
  return (
    <PageHeader
      title="Dashboard"
      description="How many doctors and patients you manage, and how that is changing."
    />
  );
}
