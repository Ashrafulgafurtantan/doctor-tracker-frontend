import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@/lib/api/errors";
import { Button } from "./button";

interface PaginationProps {
  meta: PageMeta;
  itemLabel: string; // plural, e.g. "doctors"
  onPageChange: (page: number) => void;
}

// Server-side pagination: the range and totals come from the API's meta, never from counting rows.
export function Pagination({ meta, itemLabel, onPageChange }: PaginationProps) {
  const { page, limit, total, total_pages } = meta;
  if (total === 0) return null;
  const first = (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  return (
    <nav
      aria-label={`${itemLabel} pages`}
      className="flex flex-wrap items-center justify-between gap-3 text-sm text-text-secondary"
    >
      <p className="tabular-nums">
        Showing {first}–{last} of {total} {itemLabel}
      </p>
      <div className="flex items-center gap-2">
        <Button
          size="compact"
          variant="secondary"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden size={16} strokeWidth={1.75} />
          Previous
        </Button>
        <span className="px-2 tabular-nums" aria-current="page">
          Page {page} of {Math.max(total_pages, 1)}
        </span>
        <Button
          size="compact"
          variant="secondary"
          disabled={page >= total_pages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight aria-hidden size={16} strokeWidth={1.75} />
        </Button>
      </div>
    </nav>
  );
}
