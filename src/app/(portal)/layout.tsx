import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { RequireAuth } from "@/features/auth/require-auth";

// Authenticated screens: the shell renders only once the session is confirmed. RequireAuth reads
// the URL (usePathname), so under Cache Components it must sit inside a Suspense boundary; the
// fallback is the same blank canvas the gate shows while checking the session.
export default function PortalLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas" />}>
      <RequireAuth>
        <AppShell>{children}</AppShell>
      </RequireAuth>
    </Suspense>
  );
}
