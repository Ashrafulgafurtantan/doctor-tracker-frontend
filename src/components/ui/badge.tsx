import { CircleAlert, CircleCheck, Eye, HeartPulse } from "lucide-react";
import { CONDITION_LABELS, type PatientCondition } from "@/lib/api/types";

// Contract §2.6 status badge: 24px min height, 8px padding, pill radius. Approved mapping:
// stable=success, under_observation=warning, critical=danger, recovered=info. Icon + text, so
// colour is never the only signal.
const CONDITION_STYLE = {
  stable: { className: "bg-success-soft text-success", icon: HeartPulse },
  under_observation: { className: "bg-warning-soft text-warning", icon: Eye },
  critical: { className: "bg-danger-soft text-danger", icon: CircleAlert },
  recovered: { className: "bg-info-soft text-info", icon: CircleCheck },
} as const;

export function ConditionBadge({ condition }: { condition: PatientCondition }) {
  const { className, icon: Icon } = CONDITION_STYLE[condition];
  return (
    <span
      className={`inline-flex min-h-6 items-center gap-1 rounded-pill px-2 text-xs font-semibold whitespace-nowrap ${className}`}
    >
      <Icon aria-hidden size={14} strokeWidth={1.75} />
      {CONDITION_LABELS[condition]}
    </span>
  );
}
