import Link from "next/link";
import { ArrowRight, LayoutDashboard, BarChart3, BookOpen, Sparkles } from "lucide-react";
import { serverFetch, isApiError } from "@/lib/api-server";
import { ChapterList } from "@/components/chapter/ChapterList";
import { SearchBar } from "@/components/shared/SearchBar";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import type { ChaptersResponse, ApiError } from "@/lib/types";

const QUICK_ACTIONS = [
  {
    href: "/dashboard",
    title: "Your Dashboard",
    description: "Track progress, streaks, and quiz scores.",
    icon: LayoutDashboard,
    tile: "bg-indigo-50 text-indigo-600",
  },
  {
    href: "/admin",
    title: "AI Usage",
    description: "Review premium AI calls, tokens, and cost.",
    icon: BarChart3,
    tile: "bg-emerald-50 text-emerald-600",
  },
] as const;

export default async function HomePage() {
  const data = await serverFetch<ChaptersResponse>("/chapters");

  if (isApiError(data)) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">Cloud-Native Python Course</h1>
        <ErrorMessage error={data as ApiError} />
      </div>
    );
  }

  const chapters = (data as ChaptersResponse).chapters ?? [];
  const freeCount = chapters.filter((c) => c.tier === "free").length;

  return (
    <div className="space-y-10">
      {/* Welcome hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
            <Sparkles className="size-3.5" aria-hidden="true" />
            AI-powered tutoring
          </span>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Cloud-Native Python Course
          </h1>
          <p className="text-sm leading-relaxed text-indigo-100 sm:text-base">
            Learn cloud-native Python through structured chapters, hands-on quizzes, and an adaptive
            learning path tailored to your progress.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-indigo-100">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-4" aria-hidden="true" />
              {chapters.length} chapters
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
              {freeCount} free to start
            </span>
          </div>
        </div>
        <div
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
      </section>

      {/* Quick actions */}
      <section className="grid gap-4 sm:grid-cols-2">
        {QUICK_ACTIONS.map(({ href, title, description, icon: Icon, tile }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center gap-4 rounded-xl border border-border bg-card p-5 ring-1 ring-foreground/[0.03] transition-all hover:border-primary/30 hover:shadow-md"
          >
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-lg ${tile}`}>
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground">{title}</p>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <ArrowRight
              className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden="true"
            />
          </Link>
        ))}
      </section>

      {/* Chapters */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight">Course Chapters</h2>
            <p className="text-sm text-muted-foreground">Browse the curriculum and pick up where you left off.</p>
          </div>
          <SearchBar />
        </div>
        <ChapterList chapters={chapters} />
      </section>
    </div>
  );
}
