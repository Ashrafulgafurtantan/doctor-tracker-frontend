import { CircleAlert } from "lucide-react";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  // A control inside the right edge of the input, e.g. the show/hide password button.
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

// Contract §2.6 / §4.6: label above (8px gap), 44px input with 12px padding and 10px radius,
// helper/error text 12px directly below (4px gap). Required fields show a danger asterisk and
// carry the native `required` attribute for assistive technology.
export function TextField({
  id,
  label,
  error,
  hint,
  trailing,
  required,
  className = "",
  ...props
}: TextFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-text">
        {label}
        {required && (
          <span aria-hidden className="text-danger">
            {" "}
            *
          </span>
        )}
      </label>
      <div className="relative">
        <input
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-md border bg-surface px-3 text-sm text-text transition-[border-color] duration-150 disabled:bg-surface-subtle ${
            error ? "border-danger" : "border-border-strong hover:border-text-muted"
          } ${trailing ? "pr-12" : ""}`}
          {...props}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 flex items-center gap-1 text-xs text-danger">
          <CircleAlert aria-hidden size={14} strokeWidth={1.75} />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-xs text-text-secondary">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
