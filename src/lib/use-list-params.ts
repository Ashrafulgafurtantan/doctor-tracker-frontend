"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

// List filters live in the URL (?page=2&search=card), so a filtered view survives reloads, can be
// shared, and the browser Back button undoes a filter change. Changing any filter resets page 1.
export function useListParams<K extends string>(keys: readonly K[]) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const values = useMemo(() => {
    const result = {} as Record<K, string>;
    for (const key of keys) result[key] = searchParams.get(key) ?? "";
    return result;
  }, [searchParams, keys]);

  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const update = useCallback(
    (changes: Partial<Record<K | "page", string | number>>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value === "" || value === undefined || value === null) next.delete(key);
        else next.set(key, String(value));
      }
      if (!("page" in changes)) next.delete("page");
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [searchParams, router, pathname],
  );

  const hasFilters = keys.some(
    (key) => values[key] !== "" && key !== "sort_by" && key !== "sort_order",
  );

  return { values, page, update, hasFilters };
}
