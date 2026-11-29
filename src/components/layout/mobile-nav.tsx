"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { IconButton } from "../ui/icon-button";
import { SidebarContent } from "./sidebar-content";

// Below 768px the sidebar becomes a drawer (contract §2.4). A native modal <dialog> provides
// focus containment, Escape to close and an inert page behind it without extra code.
export function MobileNav() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const open = () => dialogRef.current?.showModal();
  const close = () => dialogRef.current?.close();

  // If the window grows to tablet/desktop width while the drawer is open, close it:
  // the fixed sidebar takes over.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) dialogRef.current?.close();
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <>
      <IconButton label="Open navigation" onClick={open} className="-ml-2 md:hidden">
        <Menu aria-hidden size={20} strokeWidth={1.75} />
      </IconButton>

      <dialog
        ref={dialogRef}
        data-surface="dark"
        aria-label="Navigation"
        // A click on the dialog element itself (not its content) is a click on the backdrop.
        onClick={(event) => event.target === dialogRef.current && close()}
        className="m-0 h-dvh max-h-dvh w-(--layout-sidebar-width) max-w-full bg-sidebar p-0 opacity-0 transition-[opacity,display,overlay] transition-discrete duration-180 ease-out backdrop:bg-overlay open:opacity-100 starting:open:opacity-0 md:hidden"
      >
        <div className="relative h-full overflow-y-auto">
          <IconButton
            label="Close navigation"
            tone="dark"
            onClick={close}
            className="absolute top-4 right-3"
          >
            <X aria-hidden size={20} strokeWidth={1.75} />
          </IconButton>
          <SidebarContent onNavigate={close} />
        </div>
      </dialog>
    </>
  );
}
