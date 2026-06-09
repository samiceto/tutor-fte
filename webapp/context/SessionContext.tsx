"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { getClientSession, setSession as writeCookie } from "@/lib/session";
import { clientFetch, isApiError } from "@/lib/api";

import type { AccessCheck } from "@/lib/types";

interface SessionContextValue {
  userId: string | null;
  userTier: "free" | "premium" | null;
  hydrated: boolean;
  setUserId: (id: string) => void;
}

const SessionContext = createContext<SessionContextValue>({
  userId: null,
  userTier: null,
  hydrated: false,
  setUserId: () => {},
});

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserIdState] = useState<string | null>(null);
  const [userTier, setUserTier] = useState<"free" | "premium" | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = getClientSession();
    if (id) setUserIdState(id);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!userId) return;
    // Use access check on a known free chapter to resolve user tier
    clientFetch<AccessCheck>(`/access/check?chapter_id=ch-001&user_id=${userId}`, userId).then(
      (result) => {
        if (!isApiError(result)) {
          setUserTier(result.tier === "premium" ? "premium" : "free");
        } else {
          setUserTier("free");
        }
      }
    );
  }, [userId]);

  const setUserId = (id: string) => {
    writeCookie(id);
    setUserIdState(id);
  };

  return (
    <SessionContext.Provider value={{ userId, userTier, hydrated, setUserId }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
