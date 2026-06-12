import { serverFetch, isApiError } from "@/lib/api-server";
import { getServerSession } from "@/lib/session-server";
import { ChapterReader } from "@/components/chapter/ChapterReader";
import { NavigationBar } from "@/components/chapter/NavigationBar";
import { PremiumGate } from "@/components/premium/PremiumGate";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Chapter, AccessCheck, ApiError } from "@/lib/types";
import Link from "next/link";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ChapterPage({ params }: PageProps) {
  const { id } = await params;
  const userId = (await getServerSession()) ?? "guest";

  const [chapter, access] = await Promise.all([
    serverFetch<Chapter>(`/chapters/${id}`),
    serverFetch<AccessCheck>(`/access/check?chapter_id=${id}&user_id=${userId}`),
  ]);

  if (isApiError(chapter)) {
    return (
      <div className="space-y-4">
        <ErrorMessage error={chapter as ApiError} />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Chapters
        </Link>
      </div>
    );
  }

  const accessGranted =
    !isApiError(access) && (access as AccessCheck).access === "granted";

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          All Chapters
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{chapter.title}</h1>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary" className="gap-1.5">
            <BookOpen className="size-3.5" aria-hidden="true" />
            Chapter {chapter.order}
          </Badge>
          <Link
            href={`/chapters/${id}/quiz`}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:underline"
          >
            Take Quiz
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      {accessGranted ? (
        <>
          <div className="rounded-xl border border-border bg-card px-5 py-6 ring-1 ring-foreground/[0.03] sm:px-8 sm:py-8">
            <ChapterReader content={chapter.content} />
            <NavigationBar previousId={chapter.previous_id} nextId={chapter.next_id} />
          </div>
        </>
      ) : (
        <PremiumGate featureName="This Chapter" />
      )}
    </div>
  );
}
