import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ChapterMeta } from "@/lib/types";

interface ChapterListProps {
  chapters: ChapterMeta[];
}

export function ChapterList({ chapters }: ChapterListProps) {
  if (chapters.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-card py-12 text-center">
        <BookOpen className="size-6 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">No chapters available yet.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {chapters.map((ch) => {
        const isFree = ch.tier === "free";
        return (
          <Link
            key={ch.id}
            href={`/chapters/${ch.id}`}
            className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 ring-1 ring-foreground/[0.03] transition-all hover:border-primary/30 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-sm font-semibold text-accent-foreground">
                {ch.order}
              </span>
              <Badge
                className={
                  isFree
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300"
                }
              >
                {isFree ? "Free" : "Premium"}
              </Badge>
            </div>
            <div className="flex-1 space-y-1">
              <h3 className="font-medium leading-snug text-foreground">{ch.title}</h3>
              <p className="text-xs text-muted-foreground">Chapter {ch.order}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
              Start chapter
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
