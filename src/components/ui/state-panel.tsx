import { CircleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { userMessage } from "@/lib/api/errors";
import { Button } from "./button";

interface StatePanelProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

// Empty and "no results" states: say what is missing and offer the one useful next action.
export function StatePanel({ icon: Icon, title, description, action }: StatePanelProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-12 text-center">
      <Icon aria-hidden size={24} strokeWidth={1.75} className="text-text-secondary" />
      <div>
        <p className="text-md font-semibold text-text">{title}</p>
        {description && <p className="mt-1 text-sm text-text-secondary">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function ErrorPanel({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert">
      <StatePanel
        icon={CircleAlert}
        title="Couldn't load this data"
        description={userMessage(error)}
        action={
          onRetry && (
            <Button size="compact" variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      />
    </div>
  );
}
