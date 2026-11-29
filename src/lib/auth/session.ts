import { API_BASE_URL } from "../api/config";
import { ApiError, networkError, readEnvelope } from "../api/errors";

// Browser side of the backend's auth contract (ADR-018/019/032):
// - the access token (JWT, ~15 min) lives only in this module's memory, never in storage;
// - the refresh token is an HttpOnly cookie on the API origin that JavaScript cannot read;
// - each refresh token works once, so refreshes must never run in parallel: one in-flight
//   refresh per tab (shared promise) and one at a time across tabs (Web Locks API).

export interface Admin {
  id: string;
  name: string;
  email: string;
}

interface TokenResponse {
  access_token: string;
  token_type: "Bearer";
  expires_in: number;
  admin: Admin;
}

// Why a session ended; the login page uses it to explain the redirect.
export type SessionEndReason = "signed_out" | "expired";
type Listener = (admin: Admin | null, reason: SessionEndReason | null) => void;

const CSRF_HEADERS = { "X-CSRF-Protection": "1" };
const REFRESH_LOCK = "doctor-tracker-refresh";
const EXPIRY_MARGIN_MS = 30_000;
const CHANNEL = "doctor-tracker-auth";

let accessToken: string | null = null;
let expiresAt = 0;
let currentAdmin: Admin | null = null;
let refreshInFlight: Promise<Admin | null> | null = null;
const listeners = new Set<Listener>();

function setSession(data: TokenResponse | null, reason: SessionEndReason | null = null): void {
  accessToken = data?.access_token ?? null;
  expiresAt = data ? Date.now() + data.expires_in * 1000 : 0;
  currentAdmin = data?.admin ?? null;
  listeners.forEach((listener) => listener(currentAdmin, data ? null : reason));
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAdmin(): Admin | null {
  return currentAdmin;
}

// The token, unless it expires within 30 s (then the caller refreshes first instead of
// sending a request that would fail).
export function getValidAccessToken(): string | null {
  return accessToken && Date.now() < expiresAt - EXPIRY_MARGIN_MS ? accessToken : null;
}

async function authPost(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${API_BASE_URL}/auth${path}`, {
      method: "POST",
      credentials: "include", // send/receive the HttpOnly refresh cookie
      ...init,
    });
  } catch (cause) {
    throw networkError(cause);
  }
}

// Other tabs of this browser share the refresh cookie, so a logout here must end them too.
const channel =
  typeof window !== "undefined" && "BroadcastChannel" in window
    ? new BroadcastChannel(CHANNEL)
    : null;
channel?.addEventListener("message", (event: MessageEvent) => {
  if (event.data === "signed_out" && currentAdmin) setSession(null, "signed_out");
});

// Waits for any refresh running in another tab, so this tab sends the cookie that tab received.
async function withCrossTabLock(task: () => Promise<Admin | null>): Promise<Admin | null> {
  const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
  return locks ? await locks.request(REFRESH_LOCK, task) : task();
}

async function performRefresh(): Promise<Admin | null> {
  const response = await authPost("/refresh", { headers: CSRF_HEADERS });
  // 401: no, expired, revoked or reused refresh token. The session is over.
  if (response.status === 401) {
    setSession(null, currentAdmin ? "expired" : null);
    return null;
  }
  const { data } = await readEnvelope<TokenResponse>(response);
  setSession(data);
  return data.admin;
}

// Returns the admin when the refresh cookie is still valid, null when the session is over.
// Throws ApiError for network or server failures (the session may still be valid).
export function refreshSession(): Promise<Admin | null> {
  refreshInFlight ??= withCrossTabLock(performRefresh).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

export async function login(email: string, password: string): Promise<Admin> {
  const response = await authPost("/login", {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const { data } = await readEnvelope<TokenResponse>(response);
  setSession(data);
  return data.admin;
}

// Ends this browser's session. Local state is cleared even if the request fails, so the UI
// never stays signed in; the failure is rethrown for the caller to report.
export async function logout(): Promise<void> {
  try {
    const response = await authPost("/logout", { headers: CSRF_HEADERS });
    await readEnvelope<null>(response);
  } finally {
    setSession(null, "signed_out");
    channel?.postMessage("signed_out");
  }
}

// Ends every session of this admin on every device.
export async function logoutAll(): Promise<void> {
  const token = getValidAccessToken() ?? ((await refreshSession()) && getValidAccessToken());
  if (!token) throw new ApiError(401, "UNAUTHORIZED", "Session expired, please log in again");

  const response = await authPost("/logout-all", { headers: { Authorization: `Bearer ${token}` } });
  await readEnvelope<{ revoked_sessions: number }>(response);
  setSession(null, "signed_out");
  channel?.postMessage("signed_out");
}

// Used by the API client when a refresh cannot recover a 401.
export function expireSession(): void {
  if (currentAdmin) setSession(null, "expired");
}
