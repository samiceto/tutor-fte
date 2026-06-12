"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Flame, CircleCheckBig, Trophy, BookMarked, LayoutDashboard } from "lucide-react";
import { useSession } from "@/context/SessionContext";
import { clientFetch, isApiError } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { UpgradeButton } from "@/components/premium/UpgradeButton";
import { LearningPathPanel } from "@/components/progress/LearningPathPanel";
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

/**
 * Full dashboard content: live progress, completed chapters, and the adaptive
 * learning path. Rendered in the persistent left sidebar on desktop and inside
 * the mobile stats drawer on small screens.
 */
export function DashboardPanel() {
  const { userId, userTier, hydrated } = useSession();
  const pathname = usePathname();
  // Single snapshot set only from the fetch callback; `loading` is derived so
  // no state is written synchronously inside the effect.
  const [snapshot, setSnapshot] = useState<{ progress: ProgressSummary | null } | null>(null);

  // Refetch on session change AND on every route change so progress stays live
  // (e.g. immediately reflects a chapter just completed via a quiz).
  useEffect(() => {
    if (!hydrated || !userId) return;
    let active = true;
    clientFetch<ProgressSummary>(`/progress/${userId}`, userId).then((res) => {
      if (!active) return;
      setSnapshot({ progress: isApiError(res) ? null : res });
    });
    return () => {
      active = false;
    };
  }, [userId, hydrated, pathname]);

  const progress = snapshot?.progress ?? null;
  const loading = !hydrated || (!!userId && snapshot === null);

  const completed = progress?.completed_chapters.length ?? 0;
  const total = progress?.total_chapters ?? 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const scores = progress ? Object.values(progress.quiz_scores) : [];
  const avgQuiz = scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : null;

  return (
    <div className="space-y-4">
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
          {loading ? (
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

          {!loading && userId && (
            <div className="border-t border-border pt-4">
              <UpgradeButton size="sm" />
            </div>
          )}
        </div>
      </div>

      {/* Completed chapters */}
      {!loading && userId && progress && (
        <div className="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03]">
          <h3 className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm font-semibold text-foreground">
            <BookMarked className="size-4 text-primary" aria-hidden="true" />
            Completed Chapters
          </h3>
          {progress.completed_chapters.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-muted-foreground">
              Nothing completed yet — pass a chapter quiz to get started.
            </p>
          ) : (
            <ul className="max-h-60 space-y-1 overflow-y-auto p-2">
              {progress.completed_chapters.map((chId) => {
                const score = progress.quiz_scores[chId];
                return (
                  <li
                    key={chId}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-muted/60"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <CircleCheckBig className="size-4 shrink-0 text-emerald-500" aria-hidden="true" />
                      <span className="truncate font-medium text-foreground">{chId}</span>
                    </span>
                    {score !== undefined && (
                      <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-medium tabular-nums text-accent-foreground">
                        {score}%
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Adaptive learning path (premium) */}
      {hydrated && userId && <LearningPathPanel userId={userId} />}
    </div>
  );
}

/** Persistent left sidebar — the user's learning dashboard, visible on every route. */
export function DashboardSidebar() {
  return (
    <aside className="hidden w-72 shrink-0 lg:block" aria-label="Learning dashboard">
      <div className="sticky top-20 max-h-[calc(100vh-6rem)] space-y-4 overflow-y-auto pb-4 pr-1">
        <p className="flex items-center gap-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <LayoutDashboard className="size-3.5" aria-hidden="true" />
          Dashboard
        </p>
        <DashboardPanel />
      </div>
    </aside>
  );
}
