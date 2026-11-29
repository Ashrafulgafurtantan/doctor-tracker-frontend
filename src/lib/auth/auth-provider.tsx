"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as session from "./session";
import type { Admin, SessionEndReason } from "./session";

// checking: restoring the session from the refresh cookie on page load.
// unreachable: that check failed for network/server reasons; the session may still be valid.
export type AuthStatus = "checking" | "authenticated" | "unauthenticated" | "unreachable";

interface AuthContextValue {
  status: AuthStatus;
  admin: Admin | null;
  endReason: SessionEndReason | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  retry: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("checking");
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [endReason, setEndReason] = useState<SessionEndReason | null>(null);

  // Success and "no session" arrive through the subscription below; only a failed check
  // (network/server) is handled here.
  const checkSession = useCallback(() => {
    session.refreshSession().catch(() => setStatus("unreachable"));
  }, []);

  const retry = useCallback(() => {
    setStatus("checking");
    checkSession();
  }, [checkSession]);

  useEffect(() => {
    const unsubscribe = session.subscribe((next, reason) => {
      setAdmin(next);
      setStatus(next ? "authenticated" : "unauthenticated");
      setEndReason(reason);
    });
    // In development React runs this effect twice; refreshSession shares one in-flight
    // request, so the single-use refresh token is still sent only once.
    checkSession();
    return unsubscribe;
  }, [checkSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      admin,
      endReason,
      login: async (email, password) => {
        await session.login(email, password);
      },
      logout: session.logout,
      logoutAll: session.logoutAll,
      retry,
    }),
    [status, admin, endReason, retry],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside <AuthProvider>");
  return value;
}
