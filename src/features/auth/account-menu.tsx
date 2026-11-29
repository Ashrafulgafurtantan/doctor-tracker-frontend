"use client";

import { ChevronDown, LogOut, MonitorSmartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { userMessage } from "@/lib/api/errors";
import { useAuth } from "@/lib/auth/auth-provider";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return (
    (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")
  ).toUpperCase();
}

// Header account menu (amendment A7): who is signed in, Log out, Log out of all devices.
// Keyboard: Enter/Space/ArrowDown opens and focuses the first item, arrows move, Escape closes
// and returns focus to the trigger, Tab closes. A click outside closes it.
export function AccountMenu() {
  const { admin, logout, logoutAll } = useAuth();
  const router = useRouter();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  if (!admin) return null;

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    const items = itemRefs.current.filter((item): item is HTMLButtonElement => item !== null);
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(index + step + items.length) % items.length]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  // Logout: local session is cleared even if the server call fails (see session.logout).
  const onLogout = async () => {
    setOpen(false);
    try {
      await logout();
    } catch (failure) {
      console.warn("Logout request failed; local session cleared", userMessage(failure));
    }
    router.replace("/login");
  };

  const onLogoutAll = async () => {
    setBusy(true);
    setError(null);
    try {
      await logoutAll();
      router.replace("/login");
    } catch (failure) {
      setError(userMessage(failure));
      setBusy(false);
    }
  };

  return (
    <div ref={wrapperRef} className="relative ml-auto">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className="flex h-11 items-center gap-3 rounded-md px-2 text-sm text-text transition-[background-color] duration-150 hover:bg-surface-subtle"
      >
        <span
          aria-hidden
          className="grid size-9 place-items-center rounded-control bg-primary-soft text-sm font-semibold text-primary"
        >
          {initials(admin.name)}
        </span>
        <span className="font-medium max-md:sr-only">{admin.name}</span>
        <ChevronDown aria-hidden size={16} strokeWidth={1.75} className="text-text-secondary" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          onKeyDown={onMenuKeyDown}
          className="absolute top-full right-0 z-20 mt-2 w-72 rounded-md border border-border bg-surface py-1 shadow-dropdown transition-[opacity,translate] duration-180 ease-out starting:-translate-y-1 starting:opacity-0"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-semibold text-text">{admin.name}</p>
            <p className="truncate text-xs text-text-secondary">{admin.email}</p>
          </div>
          <div className="py-1">
            <button
              ref={(element) => {
                itemRefs.current[0] = element;
              }}
              type="button"
              role="menuitem"
              onClick={onLogout}
              className="flex h-11 w-full items-center gap-3 px-4 text-left text-sm text-text hover:bg-surface-subtle focus-visible:bg-surface-subtle"
            >
              <LogOut aria-hidden size={18} strokeWidth={1.75} className="text-text-secondary" />
              Log out
            </button>
            <button
              ref={(element) => {
                itemRefs.current[1] = element;
              }}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                setError(null);
                setConfirmAll(true);
              }}
              className="flex h-11 w-full items-center gap-3 px-4 text-left text-sm text-text hover:bg-surface-subtle focus-visible:bg-surface-subtle"
            >
              <MonitorSmartphone
                aria-hidden
                size={18}
                strokeWidth={1.75}
                className="text-text-secondary"
              />
              Log out of all devices
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmAll}
        title="Log out of all devices?"
        description="Every browser where this account is signed in, including this one, will need to sign in again."
        confirmLabel="Log out everywhere"
        busy={busy}
        error={error}
        onConfirm={onLogoutAll}
        onCancel={() => {
          setConfirmAll(false);
          triggerRef.current?.focus();
        }}
      />
    </div>
  );
}
