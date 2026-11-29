import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: string;
  // Page-level actions, e.g. "Add doctor". Only real, working controls.
  actions?: ReactNode;
}

// Page title block (contract §4): 30px Manrope 700 title, 14px secondary intro line.
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-3xl text-text">{title}</h1>
        {description && <p className="mt-1 text-sm text-text-secondary">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3 max-sm:w-full">{actions}</div>}
    </div>
  );
}
