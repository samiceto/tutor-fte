import { BookOpen, Sparkles } from "lucide-react";
import { serverFetch, isApiError } from "@/lib/api-server";
import { ChapterList } from "@/components/chapter/ChapterList";
import { SearchBar } from "@/components/shared/SearchBar";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import type { ChaptersResponse, ApiError } from "@/lib/types";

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
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-stone-800 via-stone-800 to-stone-700 px-6 py-8 text-stone-50 shadow-sm sm:px-10 sm:py-10">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-200 backdrop-blur">
            <Sparkles className="size-3.5" aria-hidden="true" />
            AI-powered tutoring
          </span>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Cloud-Native Python Course
          </h1>
          <p className="text-sm leading-relaxed text-stone-300 sm:text-base">
            Learn cloud-native Python through structured chapters, hands-on quizzes, and an adaptive
            learning path tailored to your progress.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1 text-sm text-stone-300">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-4" aria-hidden="true" />
              {chapters.length} chapters
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              {freeCount} free to start
            </span>
          </div>
        </div>
        <div
          className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-amber-400/10 blur-2xl"
          aria-hidden="true"
        />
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
