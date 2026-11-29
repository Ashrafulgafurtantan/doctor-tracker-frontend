import { SearchX } from "lucide-react";
import Link from "next/link";
import { StatePanel } from "@/components/ui/state-panel";

// A link that looks like a compact secondary Button (Button renders a <button>, not a link).
export const secondaryLinkClass =
  "inline-flex h-9 items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-3 text-sm font-semibold text-text transition-[background-color] duration-150 hover:bg-surface-subtle";

export function NotFoundPanel({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <StatePanel
      icon={SearchX}
      title={title}
      description={description}
      action={
        <Link href={href} className={secondaryLinkClass}>
          {linkLabel}
        </Link>
      }
    />
  );
}

// Placeholder with the form panel's geometry while the record loads.
export function FormSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="flex max-w-(--layout-form-max) flex-col gap-5 rounded-lg border border-border bg-surface p-6"
    >
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex flex-col gap-2">
          <div className="h-3 w-1/4 animate-pulse rounded-sm bg-surface-subtle" />
          <div className="h-11 w-full animate-pulse rounded-md bg-surface-subtle" />
        </div>
      ))}
    </div>
  );
}
