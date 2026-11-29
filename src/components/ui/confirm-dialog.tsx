"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Alert } from "./alert";
import { Button } from "./button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  busy?: boolean;
  // Shown inside the dialog so the admin can retry or cancel without losing context.
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

// Contract §2.6 dialog: 560px max, 14px radius, dialog shadow, overlay backdrop. Built on a
// native modal <dialog> (focus containment, Escape, inert page). Focus starts on Cancel so a
// stray Enter never confirms a consequential action.
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  tone = "primary",
  busy = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Unique per dialog, so several dialogs on one page never share element ids.
  const titleId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      // Escape fires "cancel"; route it through onCancel so parent state stays in sync, and
      // ignore it while the action is running.
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
      className="m-auto w-full max-w-(--layout-dialog-max) rounded-lg border border-border bg-surface p-6 text-text opacity-0 shadow-dialog transition-[opacity,translate,display,overlay] transition-discrete duration-180 ease-out backdrop:bg-overlay open:translate-y-0 open:opacity-100 starting:open:translate-y-1 starting:open:opacity-0"
    >
      <h2 id={titleId} className="text-xl">
        {title}
      </h2>
      <div id={descriptionId} className="mt-2 text-sm text-text-secondary">
        {description}
      </div>
      {error && (
        <div className="mt-4">
          <Alert tone="danger">{error}</Alert>
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-end gap-3 max-sm:flex-col-reverse">
        <Button ref={cancelRef} variant="secondary" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
        <Button
          variant={tone === "danger" ? "danger" : "primary"}
          loading={busy}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
