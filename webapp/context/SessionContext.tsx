"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { getClientSession, setSession as writeCookie } from "@/lib/session";
import { clientFetch, isApiError } from "@/lib/api";

import type { TierStatus, UpgradeResult } from "@/lib/types";

interface SessionContextValue {
  userId: string | null;
  userTier: "free" | "premium" | null;
  hydrated: boolean;
  /** Seconds left on a timed (demo) premium grant; 0 when free or permanent. */
  premiumSecondsRemaining: number;
  /** True once the user's one-time premium trial has been consumed. */
  premiumUsed: boolean;
  upgrading: boolean;
  setUserId: (id: string) => void;
  upgrade: () => Promise<boolean>;
  refreshTier: () => void;
}

const SessionContext = createContext<SessionContextValue>({
  userId: null,
  userTier: null,
  hydrated: false,
  premiumSecondsRemaining: 0,
  premiumUsed: false,
  upgrading: false,
  setUserId: () => {},
  upgrade: async () => false,
  refreshTier: () => {},
});

const emptySubscribe = () => () => {};

export function SessionProvider({ children }: { children: React.ReactNode }) {
  // Cookie-backed session id: null during SSR, resolved synchronously after
  // hydration via useSyncExternalStore (no setState-in-effect needed).
  const cookieUserId = useSyncExternalStore(emptySubscribe, getClientSession, () => null);
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [overrideUserId, setOverrideUserId] = useState<string | null>(null);
  const userId = overrideUserId ?? cookieUserId;

  const [userTier, setUserTier] = useState<"free" | "premium" | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [premiumUsed, setPremiumUsed] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  const refreshTier = useCallback(() => {
    if (!userId) return;
    clientFetch<TierStatus>(`/admin/status/${userId}`, userId).then((res) => {
      if (isApiError(res)) {
        setUserTier("free");
        setSecondsRemaining(0);
        return;
      }
      setUserTier(res.tier === "premium" ? "premium" : "free");
      setSecondsRemaining(res.tier === "premium" ? res.seconds_remaining : 0);
      setPremiumUsed(res.premium_used);
    });
  }, [userId]);

  // Resolve tier whenever the session changes. A session id is never cleared
  // once set, so there is nothing to reset on the null branch — tier state
  // already holds its defaults until the first session exists.
  useEffect(() => {
    if (!userId) return;
    refreshTier();
  }, [userId, refreshTier]);

  // Countdown for timed (demo) premium: tick down, then revert to free and re-sync with backend.
  const revertedRef = useRef(false);
  useEffect(() => {
    if (secondsRemaining <= 0) return;
    revertedRef.current = false;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (!revertedRef.current) {
            revertedRef.current = true;
            setUserTier("free");
            // Confirm with the backend (it auto-reverts the row on read).
            refreshTier();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsRemaining, refreshTier]);

  const setUserId = (id: string) => {
    writeCookie(id);
    setOverrideUserId(id);
  };

  const upgrade = useCallback(async (): Promise<boolean> => {
    if (!userId) return false;
    setUpgrading(true);
    const res = await clientFetch<UpgradeResult>(`/admin/upgrade`, userId, { method: "POST" });
    setUpgrading(false);
    if (isApiError(res)) {
      // Likely the one-time trial was already used (409) — re-sync so the button locks.
      setPremiumUsed(true);
      refreshTier();
      return false;
    }
    setUserTier("premium");
    setSecondsRemaining(res.seconds_remaining);
    setPremiumUsed(true);
    return true;
  }, [userId, refreshTier]);

  return (
    <SessionContext.Provider
      value={{
        userId,
        userTier,
        hydrated,
        premiumSecondsRemaining: secondsRemaining,
        premiumUsed,
        upgrading,
        setUserId,
        upgrade,
        refreshTier,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
