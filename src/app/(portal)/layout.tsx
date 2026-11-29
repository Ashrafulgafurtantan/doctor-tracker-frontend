import { AppShell } from "@/components/layout/app-shell";

// Route group for the authenticated screens. The session gate is added in the auth task.
export default function PortalLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
