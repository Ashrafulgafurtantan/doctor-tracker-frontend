import { CircleAlert, CircleCheck, Info, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type Tone = "danger" | "info" | "success";

const TONES: Record<Tone, { icon: LucideIcon; className: string }> = {
  danger: { icon: CircleAlert, className: "border-danger bg-danger-soft text-danger" },
  info: { icon: Info, className: "border-info bg-info-soft text-info" },
  success: { icon: CircleCheck, className: "border-success bg-success-soft text-success" },
};

interface AlertProps {
  tone: Tone;
  children: ReactNode;
  action?: ReactNode;
}

// Inline feedback next to the action that caused it (amendment A5: no toasts). Errors use
// role="alert" so screen readers announce them; the icon + text mean colour is never the only cue.
export function Alert({ tone, children, action }: AlertProps) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-md border px-4 py-3 text-sm ${className}`}
    >
      <Icon aria-hidden size={18} strokeWidth={1.75} className="shrink-0" />
      <div className="flex-1 text-text">{children}</div>
      {action}
    </div>
  );
}
