"use client";

import { LoaderCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-provider";
import { loginPath } from "@/lib/auth/redirects";

// Gate for the portal routes. This only decides what to render: the Express API checks the
// access token on every request, so hiding UI is not the security boundary.
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status, endReason, retry } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace(loginPath(pathname, endReason));
  }, [status, endReason, pathname, router]);

  if (status === "authenticated") return children;

  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-4">
      {status === "unreachable" ? (
        <div className="w-full max-w-(--layout-login-max)">
          <Alert
            tone="danger"
            action={
              <Button size="compact" variant="secondary" onClick={retry}>
                Try again
              </Button>
            }
          >
            Can&apos;t reach the server to check your session.
          </Alert>
        </div>
      ) : (
        <p role="status" className="flex items-center gap-2 text-sm text-text-secondary">
          <LoaderCircle aria-hidden size={18} strokeWidth={1.75} className="animate-spin" />
          Checking your session…
        </p>
      )}
    </div>
  );
}
