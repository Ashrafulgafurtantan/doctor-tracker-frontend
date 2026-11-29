"use client";

import { usePathname } from "next/navigation";
import { MobileNav } from "./mobile-nav";
import { activeNavItem } from "./navigation";

// Contract §3 header: 72px (64px below 768px, A2), white, bottom border. Left: the current
// section (the page body carries the large title). Right: only real controls; the account
// menu is added with authentication.
export function AppHeader() {
  const section = activeNavItem(usePathname());

  return (
    <header className="sticky top-0 z-10 h-(--layout-header-height) border-b border-border bg-surface">
      {/* Same width and gutters as <main>, so header content lines up with the page on wide screens. */}
      <div className="mx-auto flex h-full max-w-(--layout-content-max) items-center gap-3 px-(--layout-page-x)">
        <MobileNav />
        {section && <p className="text-sm font-semibold text-text">{section.label}</p>}
      </div>
    </header>
  );
}
