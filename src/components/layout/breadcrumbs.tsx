"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface Crumb {
  label: string;
  href?: string;
}

const BreadcrumbContext = createContext<{
  crumbs: Crumb[];
  setCrumbs: (crumbs: Crumb[]) => void;
} | null>(null);

export function BreadcrumbProvider({ children }: { children: ReactNode }) {
  const [crumbs, setCrumbs] = useState<Crumb[]>([]);
  return (
    <BreadcrumbContext.Provider value={{ crumbs, setCrumbs }}>
      {children}
    </BreadcrumbContext.Provider>
  );
}

// Amendment A7: detail/edit pages put a breadcrumb in the header; top-level pages set none.
// The key makes the effect re-run only when the trail's text actually changes.
export function useBreadcrumbs(crumbs: Crumb[]) {
  const context = useContext(BreadcrumbContext);
  const key = JSON.stringify(crumbs);
  useEffect(() => {
    context?.setCrumbs(JSON.parse(key) as Crumb[]);
    return () => context?.setCrumbs([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures `crumbs`
  }, [key]);
}

export function HeaderBreadcrumbs() {
  const crumbs = useContext(BreadcrumbContext)?.crumbs ?? [];
  if (crumbs.length === 0) return null;
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex items-center gap-2 text-sm">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={`${crumb.label}-${index}`} className="flex min-w-0 items-center gap-2">
              {index > 0 && (
                <ChevronRight
                  aria-hidden
                  size={16}
                  strokeWidth={1.75}
                  className="shrink-0 text-text-muted"
                />
              )}
              {crumb.href && !last ? (
                <Link href={crumb.href} className="text-text-secondary hover:text-text">
                  {crumb.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className="truncate font-semibold text-text"
                >
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
