import { UserX } from "lucide-react";
import { ErrorPanel, StatePanel } from "@/components/ui/state-panel";
import { ApiError } from "@/lib/api/errors";
import { LinkButton } from "./link-button";

// A malformed id is rejected with 400 before the lookup, so it is "not found" to the admin too.
export const isNotFound = (error: unknown) =>
  error instanceof ApiError && (error.status === 404 || error.status === 400);

export function DoctorNotFound() {
  return (
    <StatePanel
      icon={UserX}
      title="Doctor not found"
      description="This doctor may have been deleted, or the link is incorrect."
      action={
        <LinkButton href="/doctors" size="compact">
          Back to doctors
        </LinkButton>
      }
    />
  );
}

export function DoctorLoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return isNotFound(error) ? <DoctorNotFound /> : <ErrorPanel error={error} onRetry={onRetry} />;
}

export function PanelSkeleton({ lines = 4 }: { lines?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="flex flex-col gap-4 rounded-lg border border-border bg-surface p-6"
    >
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className="h-4 w-2/3 animate-pulse rounded-sm bg-surface-subtle" />
      ))}
    </div>
  );
}
