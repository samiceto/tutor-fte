import { CircleCheckBig, BookMarked } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { ProgressSummary } from "@/lib/types";

interface ProgressDashboardProps {
  progress: ProgressSummary;
  completionPercent: number;
}

export function ProgressDashboard({ progress, completionPercent }: ProgressDashboardProps) {
  const completed = progress.completed_chapters;

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <BookMarked className="size-4 text-primary" aria-hidden="true" />
          Learning Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 py-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">Overall completion</span>
            <span className="text-sm font-semibold tabular-nums text-foreground">{completionPercent}%</span>
          </div>
          <Progress value={completionPercent} className="h-2.5" />
          <p className="text-xs text-muted-foreground">
            {completed.length} of {progress.total_chapters} chapters completed
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Completed chapters</h3>
          {completed.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-8 text-center">
              <CircleCheckBig className="size-5 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">No chapters completed yet — start learning!</p>
            </div>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {completed.map((chId) => {
                const score = progress.quiz_scores[chId];
                return (
                  <li
                    key={chId}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <CircleCheckBig className="size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span className="truncate font-medium text-foreground">{chId}</span>
                    </span>
                    {score !== undefined && (
                      <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground tabular-nums">
                        Quiz {score}%
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
