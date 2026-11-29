"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";

interface SearchInputProps {
  id: string;
  label: string;
  value: string;
  // Called 300ms after typing stops, so each keystroke doesn't send a request.
  onChange: (value: string) => void;
  placeholder?: string;
}

// Contract §4.3: 320px on desktop, 44px high, 10px radius. Full width on mobile.
export function SearchInput({ id, label, value, onChange, placeholder }: SearchInputProps) {
  const [text, setText] = useState(value);
  // When the URL value changes from elsewhere (Back button, "Clear filters"), show it. Adjusting
  // state during render is React's recommended pattern for syncing from props.
  const [syncedValue, setSyncedValue] = useState(value);
  if (value !== syncedValue) {
    setSyncedValue(value);
    setText(value);
  }

  useEffect(() => {
    if (text === value) return;
    const timer = setTimeout(() => onChange(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text, value, onChange]);

  return (
    <div className="relative w-full md:w-80">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden
        size={18}
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-text-secondary"
      />
      <input
        id={id}
        type="search"
        value={text}
        placeholder={placeholder}
        onChange={(event) => setText(event.target.value)}
        className="h-11 w-full rounded-md border border-border-strong bg-surface pr-10 pl-10 text-sm text-text transition-[border-color] duration-150 placeholder:text-text-secondary hover:border-text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setText("");
            onChange("");
          }}
          className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-control text-text-secondary hover:bg-surface-subtle"
        >
          <X aria-hidden size={16} strokeWidth={1.75} />
        </button>
      )}
    </div>
  );
}
