"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, CircleCheckBig, Trophy, ArrowRight, LayoutDashboard } from "lucide-react";
import { useSession } from "@/context/SessionContext";
import { clientFetch, isApiError } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { UpgradeButton } from "@/components/premium/UpgradeButton";
import { cn } from "@/lib/utils";
import type { ProgressSummary } from "@/lib/types";

function ProgressRing({ percent }: { percent: number }) {
  const size = 132;
  const stroke = 11;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, percent)) / 100);
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="stroke-primary transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground">{percent}%</span>
        <span className="text-xs text-muted-foreground">complete</span>
      </div>
    </div>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
  className,
}: {
  icon: typeof Flame;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-border bg-card px-2 py-3 text-center">
      <Icon className={cn("size-4", className)} aria-hidden="true" />
      <span className="text-base font-semibold leading-none tabular-nums text-foreground">{value}</span>
      <span className="text-[11px] leading-none text-muted-foreground">{label}</span>
    </div>
  );
}

export function ProgressSidebar() {
  const { userId, userTier, hydrated } = useSession();
  const pathname = usePathname();
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);

  // Refetch on session change AND on every route change so progress stays live
  // (e.g. immediately reflects a chapter just completed via a quiz).
  useEffect(() => {
    if (!hydrated) return;
    if (!userId) {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    clientFetch<ProgressSummary>(`/progress/${userId}`, userId).then((res) => {
      if (!active) return;
      setProgress(isApiError(res) ? null : res);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [userId, hydrated, pathname]);

  const completed = progress?.completed_chapters.length ?? 0;
  const total = progress?.total_chapters ?? 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const scores = progress ? Object.values(progress.quiz_scores) : [];
  const avgQuiz = scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : null;

  return (
    <aside className="hidden w-72 shrink-0 lg:block">
      <div className="sticky top-20 space-y-4">
        <div className="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03]">
          {/* User header */}
          <div className="flex items-center gap-3 border-b border-border bg-muted/40 px-4 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {userId ? userId.replace(/^user-/, "").slice(0, 2).toUpperCase() : "?"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{userId ?? "No session"}</p>
              <p className="text-xs capitalize text-muted-foreground">{userTier ?? "guest"} tier</p>
            </div>
          </div>

          <div className="space-y-4 p-4">
            {!hydrated || loading ? (
              <>
                <div className="flex justify-center py-2">
                  <Skeleton className="size-[132px] rounded-full" />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-[68px] rounded-lg" />
                  ))}
                </div>
              </>
            ) : !userId ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Set up a session to track your live progress.
              </p>
            ) : (
              <>
                <p className="text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Course Progress
                </p>
                <div className="flex justify-center">
                  <ProgressRing percent={percent} />
                </div>
                <p className="text-center text-xs text-muted-foreground">
                  {completed} of {total} chapters completed
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <MiniStat icon={Flame} label="Streak" value={`${progress?.streak_days ?? 0}`} className="text-amber-500" />
                  <MiniStat icon={CircleCheckBig} label="Done" value={`${completed}`} className="text-emerald-500" />
                  <MiniStat icon={Trophy} label="Avg" value={avgQuiz !== null ? `${avgQuiz}%` : "—"} className="text-violet-500" />
                </div>
              </>
            )}

            {hydrated && !loading && userId && (
              <div className="border-t border-border pt-4">
                <UpgradeButton size="sm" />
              </div>
            )}
          </div>

          {userId && (
            <Link
              href="/dashboard"
              className="flex items-center justify-between gap-2 border-t border-border px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-accent"
            >
              <span className="flex items-center gap-2">
                <LayoutDashboard className="size-4" aria-hidden="true" />
                View full dashboard
              </span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
