"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActivePath } from "./navigation";

interface SidebarContentProps {
  // Called after a link is chosen, so the mobile drawer can close itself.
  onNavigate?: () => void;
}

// Wordmark + primary navigation. Rendered by the fixed desktop sidebar and by the mobile drawer.
// The bottom account area arrives with the authentication task (it needs the admin from /me).
export function SidebarContent({ onNavigate }: SidebarContentProps) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col px-4">
      <div className="flex h-18 flex-col justify-center">
        <span className="font-heading text-lg font-bold text-surface">Doctor Tracker</span>
        <span className="text-xs font-semibold tracking-overline text-sidebar-text uppercase">
          Admin portal
        </span>
      </div>

      <nav aria-label="Primary" className="mt-6">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex h-11 items-center gap-3 rounded-control px-3 text-sm font-medium transition-[background-color,color,border-color] duration-150 ${
                    active
                      ? "bg-sidebar-active text-surface"
                      : "text-sidebar-text hover:bg-sidebar-hover"
                  }`}
                >
                  {active && (
                    <span aria-hidden className="absolute inset-y-2 left-0 w-0.75 bg-accent" />
                  )}
                  <Icon aria-hidden size={18} strokeWidth={1.75} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
