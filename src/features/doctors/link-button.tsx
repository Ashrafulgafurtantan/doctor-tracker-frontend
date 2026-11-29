import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary";
type Size = "default" | "compact";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-surface hover:bg-primary-hover",
  secondary: "border border-border-strong bg-surface text-text hover:bg-surface-subtle",
};

const SIZES: Record<Size, string> = {
  default: "h-11 px-4 rounded-md",
  compact: "h-9 px-3 rounded-control",
};

// A navigation link styled like Button (same §2.6 sizes), for actions that open another page.
export function LinkButton({
  variant = "secondary",
  size = "default",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return (
    <Link
      className={`inline-flex items-center justify-center gap-2 text-sm font-semibold whitespace-nowrap transition-[background-color,color,border-color] duration-150 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
