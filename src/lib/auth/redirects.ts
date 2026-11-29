import type { SessionEndReason } from "./session";

export const DEFAULT_AFTER_LOGIN = "/dashboard";

// Only same-site paths are accepted as ?next=, so a crafted link cannot send the admin to
// another site after they sign in (open-redirect protection).
export function safeNextPath(raw: string | null | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return DEFAULT_AFTER_LOGIN;
  }
  if (raw === "/login" || raw.startsWith("/login?") || raw.startsWith("/login/")) {
    return DEFAULT_AFTER_LOGIN;
  }
  return raw;
}

export function loginPath(currentPath: string, reason: SessionEndReason | null): string {
  if (reason === "signed_out") return "/login";
  const params = new URLSearchParams({ next: currentPath });
  if (reason === "expired") params.set("reason", "expired");
  return `/login?${params.toString()}`;
}
