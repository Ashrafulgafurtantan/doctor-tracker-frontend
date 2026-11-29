import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes, Ref } from "react";

type Variant = "primary" | "secondary" | "danger";
type Size = "default" | "compact";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  // Disables the button and shows a spinner, preventing duplicate submissions.
  loading?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-surface hover:bg-primary-hover",
  secondary: "border border-border-strong bg-surface text-text hover:bg-surface-subtle",
  danger: "bg-danger text-surface hover:opacity-90",
};

// Contract §2.6: default 44px high / 16px padding / 10px radius; compact 36px / 12px / 8px.
const SIZES: Record<Size, string> = {
  default: "h-11 px-4 rounded-md",
  compact: "h-9 px-3 rounded-control",
};

export function Button({
  variant = "primary",
  size = "default",
  loading = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 text-sm font-semibold transition-[background-color,color,border-color] duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {loading && (
        <LoaderCircle aria-hidden size={16} strokeWidth={1.75} className="animate-spin" />
      )}
      {children}
    </button>
  );
}
