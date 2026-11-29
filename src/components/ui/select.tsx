import { ChevronDown } from "lucide-react";
import type { Ref, SelectHTMLAttributes } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  // Visible label, or screen-reader-only when the control sits in a labelled filter bar.
  label: string;
  hideLabel?: boolean;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  ref?: Ref<HTMLSelectElement>;
}

// Contract §2.6 select: 44px, 12px padding, 10px radius. Native <select> for accessibility.
export function Select({
  id,
  label,
  hideLabel,
  error,
  options,
  placeholder,
  required,
  className = "",
  ...props
}: SelectProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={hideLabel ? "sr-only" : "mb-2 block text-sm font-semibold text-text"}
      >
        {label}
        {required && !hideLabel && (
          <span aria-hidden className="text-danger">
            {" "}
            *
          </span>
        )}
      </label>
      <div className="relative">
        <select
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-11 w-full appearance-none rounded-md border bg-surface pr-10 pl-3 text-sm text-text transition-[border-color] duration-150 ${
            error ? "border-danger" : "border-border-strong hover:border-text-muted"
          }`}
          {...props}
        >
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          size={16}
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-text-secondary"
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
