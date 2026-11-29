import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  // Required: an icon-only button has no visible text, so this is its accessible name.
  label: string;
  tone?: "light" | "dark";
  children: ReactNode;
}

const TONES = {
  light: "text-text-secondary hover:bg-surface-subtle hover:text-text",
  dark: "text-sidebar-text hover:bg-sidebar-hover",
};

// Contract §2.6: 36 × 36, 8px radius (A1).
export function IconButton({
  label,
  tone = "light",
  className = "",
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-control transition-[background-color,color,border-color] duration-150 disabled:opacity-60 ${TONES[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
