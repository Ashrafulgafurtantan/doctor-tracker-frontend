"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState, type ReactNode } from "react";
import { ApiError } from "../api/errors";
import { subscribe } from "../auth/session";

// Server state (doctors, patients, dashboard) lives in TanStack Query: cached per query key,
// deduplicated, and refetched after mutations. Auth state stays in AuthProvider.
export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            // Don't retry client errors (validation, not found, auth); retry network/server once.
            retry: (failureCount, error) =>
              !(error instanceof ApiError && error.status >= 400 && error.status < 500) &&
              failureCount < 1,
          },
        },
      }),
  );

  // A signed-out admin must never see the previous admin's cached data.
  useEffect(
    () =>
      subscribe((admin) => {
        if (!admin) client.clear();
      }),
    [client],
  );

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
