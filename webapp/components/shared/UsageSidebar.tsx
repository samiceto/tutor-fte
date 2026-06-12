"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Activity, BarChart3, Cpu, DollarSign, Lock, Receipt } from "lucide-react";
import { useSession } from "@/context/SessionContext";
import { clientFetch, isApiError } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { UpgradeButton } from "@/components/premium/UpgradeButton";
import { Badge } from "@/components/ui/badge";
import type { UsageResponse, ApiError } from "@/lib/types";

const RECENT_LIMIT = 6;

function UsageStat({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: typeof DollarSign;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2.5">
      <span className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className={`size-4 ${className ?? ""}`} aria-hidden="true" />
        {label}
      </span>
      <span className="text-sm font-semibold tabular-nums text-foreground">{value}</span>
    </div>
  );
}

/**
 * AI usage analytics: total cost, calls, tokens, and recent call history.
 * Rendered in the persistent right sidebar on desktop and inside the mobile
 * stats drawer on small screens.
 */
export function UsagePanel() {
  const { userId, userTier, hydrated } = useSession();
  const pathname = usePathname();
  // Single snapshot set only from the fetch callback; `loading` is derived so
  // no state is written synchronously inside the effect.
  const [snapshot, setSnapshot] = useState<{
    usage: UsageResponse | null;
    error: ApiError | null;
  } | null>(null);

  // Refetch on route change so new AI calls (assessments, learning paths)
  // appear immediately; userTier dependency re-syncs after an upgrade.
  useEffect(() => {
    if (!hydrated || !userId) return;
    let active = true;
    clientFetch<UsageResponse>(`/premium/usage/${userId}`, userId).then((res) => {
      if (!active) return;
      setSnapshot(
        isApiError(res) ? { usage: null, error: res } : { usage: res, error: null }
      );
    });
    return () => {
      active = false;
    };
  }, [userId, userTier, hydrated, pathname]);

  const usage = snapshot?.usage ?? null;
  const error = snapshot?.error ?? null;
  const loading = !hydrated || (!!userId && snapshot === null);

  const totalCalls = usage?.records.length ?? 0;
  const totalTokens =
    usage?.records.reduce((sum, r) => sum + r.prompt_tokens + r.completion_tokens, 0) ?? 0;
  const recent = usage ? [...usage.records].slice(-RECENT_LIMIT).reverse() : [];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03]">
      <h3 className="flex items-center gap-2 border-b border-border bg-muted/40 px-4 py-3 text-sm font-semibold text-foreground">
        <BarChart3 className="size-4 text-primary" aria-hidden="true" />
        AI Usage
      </h3>

      <div className="space-y-3 p-4">
        {loading ? (
          <>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-11 rounded-lg" />
            ))}
          </>
        ) : !userId ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Set up a session to see your AI usage.
          </p>
        ) : error?.type === "premium_required" ? (
          <div className="space-y-3 py-2 text-center">
            <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/60">
              <Lock className="size-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            </span>
            <p className="text-sm text-muted-foreground">
              Usage analytics unlock with Premium — AI calls, tokens, and cost per feature.
            </p>
            <UpgradeButton size="sm" />
          </div>
        ) : error ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            Usage data is unavailable right now.
          </p>
        ) : (
          <>
            <UsageStat
              icon={DollarSign}
              label="Total cost"
              value={`$${usage!.total_cost_usd.toFixed(4)}`}
              className="text-emerald-500"
            />
            <UsageStat icon={Activity} label="AI calls" value={`${totalCalls}`} className="text-indigo-500 dark:text-indigo-400" />
            <UsageStat icon={Cpu} label="Tokens" value={totalTokens.toLocaleString()} className="text-violet-500" />

            <div className="border-t border-border pt-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <Receipt className="size-3.5" aria-hidden="true" />
                Recent calls
              </p>
              {recent.length === 0 ? (
                <p className="py-3 text-center text-xs text-muted-foreground">
                  No AI calls yet. Try an assessment or the learning path.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {recent.map((record) => (
                    <li
                      key={record.id}
                      className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-xs transition-colors hover:bg-muted/60"
                    >
                      <Badge
                        className={
                          record.feature === "assessments"
                            ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
                            : "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/60 dark:text-sky-300"
                        }
                      >
                        {record.feature.replace("_", " ")}
                      </Badge>
                      <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                        <span className="font-medium tabular-nums text-foreground">
                          ${record.estimated_cost_usd.toFixed(4)}
                        </span>
                        {new Date(record.created_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** Persistent right sidebar — AI usage analytics, visible on every route. */
export function UsageSidebar() {
  return (
    <aside className="hidden w-72 shrink-0 xl:block" aria-label="AI usage">
      <div className="sticky top-20 max-h-[calc(100vh-6rem)] space-y-4 overflow-y-auto pb-4 pl-1">
        <p className="flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <BarChart3 className="size-3.5" aria-hidden="true" />
          Usage
        </p>
        <UsagePanel />
      </div>
    </aside>
  );
}
