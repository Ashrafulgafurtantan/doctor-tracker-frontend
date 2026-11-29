import type { ReactNode } from "react";
import { AppHeader } from "./app-header";
import { BreadcrumbProvider } from "./breadcrumbs";
import { SidebarContent } from "./sidebar-content";

// Authenticated layout (contract §3): fixed evergreen sidebar from 768px up, sticky header,
// canvas content area with the §2.4 paddings. Dimensions come from the --layout-* variables in
// globals.css, which change per breakpoint.
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <BreadcrumbProvider>
      <div className="min-h-dvh">
        <a
          href="#main"
          className="sr-only z-20 rounded-md bg-surface px-4 py-3 text-sm font-semibold text-primary focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          Skip to content
        </a>

        <aside
          data-surface="dark"
          className="fixed inset-y-0 left-0 hidden w-(--layout-sidebar-width) overflow-y-auto bg-sidebar md:block"
        >
          <SidebarContent />
        </aside>

        <div className="md:pl-(--layout-sidebar-width)">
          <AppHeader />
          <main
            id="main"
            tabIndex={-1}
            className="mx-auto max-w-(--layout-content-max) px-(--layout-page-x) pt-(--layout-page-top) pb-(--layout-page-bottom) focus:outline-none"
          >
            {children}
          </main>
        </div>
      </div>
    </BreadcrumbProvider>
  );
}
