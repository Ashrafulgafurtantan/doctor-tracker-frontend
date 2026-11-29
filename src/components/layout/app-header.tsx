import { AccountMenu } from "@/features/auth/account-menu";
import { HeaderBreadcrumbs } from "./breadcrumbs";
import { MobileNav } from "./mobile-nav";

// Contract §3 header: 72px (64px below 768px, A2), white, bottom border. Per amendment A7 the
// left side carries a breadcrumb only on detail/edit pages (added with those pages); top-level
// pages leave it empty because the page h1 is the title. Right: the account menu.
export function AppHeader() {
  return (
    <header className="sticky top-0 z-10 h-(--layout-header-height) border-b border-border bg-surface">
      {/* Same width and gutters as <main>, so header content lines up with the page on wide screens. */}
      <div className="mx-auto flex h-full max-w-(--layout-content-max) items-center gap-3 px-(--layout-page-x)">
        <MobileNav />
        <HeaderBreadcrumbs />
        <AccountMenu />
      </div>
    </header>
  );
}
