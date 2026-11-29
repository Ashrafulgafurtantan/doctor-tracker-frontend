import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";

// Contract §4.3 table: white, standard border, 14px radius, surface-subtle header with 12px/600
// secondary text, rows ≥56px, cells 16px × 14px (amendment A3), canvas row hover. Wide tables
// scroll horizontally inside their frame instead of shrinking text.

export function DataTable({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    // `relative` makes this scroll box the containing block for absolutely positioned content
    // (e.g. sr-only header labels), so it is clipped here instead of widening the whole page.
    <div className="relative overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export function Th({ className = "", children, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={`h-11 border-b border-border bg-surface-subtle px-4 text-xs font-semibold whitespace-nowrap text-text-secondary ${className}`}
      {...props}
    >
      {children}
    </th>
  );
}

export function Tr({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <tr
      className={`border-b border-border transition-[background-color] duration-150 last:border-b-0 hover:bg-canvas ${className}`}
    >
      {children}
    </tr>
  );
}

export function Td({ className = "", children, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={`h-14 px-4 py-3.5 align-middle text-text-secondary ${className}`} {...props}>
      {children}
    </td>
  );
}

// Placeholder rows with the table's real geometry, so loading does not shift the layout.
export function SkeletonRows({ columns, rows = 5 }: { columns: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, row) => (
        <tr key={row} className="border-b border-border last:border-b-0">
          {Array.from({ length: columns }, (_, column) => (
            <td key={column} className="h-14 px-4 py-3.5">
              <div className="h-3 w-3/4 animate-pulse rounded-sm bg-surface-subtle" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
