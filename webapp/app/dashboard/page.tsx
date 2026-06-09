import { redirect } from "next/navigation";
import { CheckCircle2, Flame, GraduationCap, Trophy } from "lucide-react";
import { serverFetch, isApiError } from "@/lib/api-server";
import { getServerSession } from "@/lib/session-server";
import { ProgressDashboard } from "@/components/progress/ProgressDashboard";
import { LearningPathPanel } from "@/components/progress/LearningPathPanel";
import { StatCard } from "@/components/shared/StatCard";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import type { ProgressSummary, ApiError } from "@/lib/types";

export default async function DashboardPage() {
  const userId = await getServerSession();
  if (!userId) {
    redirect("/?toast=session_required");
  }

  const data = await serverFetch<ProgressSummary>(`/progress/${userId}`);

  if (isApiError(data)) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">Your Progress</h1>
        <ErrorMessage error={data as ApiError} />
      </div>
    );
  }

  const progress = data as ProgressSummary;
  const completed = progress.completed_chapters.length;
  const completionPercent =
    progress.total_chapters > 0 ? Math.round((completed / progress.total_chapters) * 100) : 0;
  const scores = Object.values(progress.quiz_scores);
  const avgQuiz = scores.length
    ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
    : null;

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Your Progress</h1>
        <p className="text-sm text-muted-foreground">
          A snapshot of how far you&apos;ve come and what to learn next.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Course Completion"
          value={`${completionPercent}%`}
          hint={`${completed} of ${progress.total_chapters} chapters`}
          icon={GraduationCap}
          accent="indigo"
        />
        <StatCard
          label="Chapters Completed"
          value={`${completed}/${progress.total_chapters}`}
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          label="Day Streak"
          value={progress.streak_days}
          hint={
            progress.last_active_date
              ? `Last active ${new Date(progress.last_active_date).toLocaleDateString()}`
              : "Keep it going!"
          }
          icon={Flame}
          accent="amber"
        />
        <StatCard
          label="Avg. Quiz Score"
          value={avgQuiz !== null ? `${avgQuiz}%` : "—"}
          hint={scores.length ? `${scores.length} quizzes taken` : "No quizzes yet"}
          icon={Trophy}
          accent="violet"
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProgressDashboard progress={progress} completionPercent={completionPercent} />
        </div>
        <div>
          <LearningPathPanel userId={userId} />
        </div>
      </div>
    </div>
  );
}
