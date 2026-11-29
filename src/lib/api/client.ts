import { expireSession, getValidAccessToken, refreshSession } from "../auth/session";
import { API_BASE_URL } from "./config";
import { ApiError, networkError, readEnvelope, type PageMeta } from "./errors";

type QueryValue = string | number | boolean | undefined | null;

export interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Record<string, QueryValue>;
  body?: unknown;
  signal?: AbortSignal;
}

// The base may be absolute (local dev: http://localhost:4000/api/v1) or relative (production
// behind one domain: /api/v1), so relative bases resolve against the page's origin.
export function buildUrl(
  path: string,
  query?: Record<string, QueryValue>,
  base: string = API_BASE_URL,
): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost";
  const url = new URL(`${base}${path}`, origin);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "")
      url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function tokenOrRefresh(): Promise<string | null> {
  return getValidAccessToken() ?? ((await refreshSession()) && getValidAccessToken());
}

// The only way feature code calls protected endpoints. Adds the Bearer token, refreshes it when
// it is about to expire, and retries once after a 401 (the token may have expired in flight).
// If the session cannot be recovered it ends the session, which sends the app to /login.
export async function apiRequest<T>(
  path: string,
  { method = "GET", query, body, signal }: RequestOptions = {},
): Promise<{ data: T; meta?: PageMeta }> {
  const send = async (token: string) => {
    try {
      return await fetch(buildUrl(path, query), {
        method,
        signal,
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (cause) {
      if (signal?.aborted) throw cause;
      throw networkError(cause);
    }
  };

  const sessionOver = () => {
    expireSession();
    return new ApiError(401, "UNAUTHORIZED", "Session expired, please log in again");
  };

  let token = await tokenOrRefresh();
  if (!token) throw sessionOver();

  let response = await send(token);
  if (response.status === 401) {
    token = (await refreshSession()) && getValidAccessToken();
    if (!token) throw sessionOver();
    response = await send(token);
    if (response.status === 401) throw sessionOver();
  }
  return readEnvelope<T>(response);
}
