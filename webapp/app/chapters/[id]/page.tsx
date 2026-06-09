import { serverFetch, isApiError } from "@/lib/api-server";
import { getServerSession } from "@/lib/session-server";
import { ChapterReader } from "@/components/chapter/ChapterReader";
import { NavigationBar } from "@/components/chapter/NavigationBar";
import { PremiumGate } from "@/components/premium/PremiumGate";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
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
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← Back to Chapters
        </Link>
      </div>
    );
  }

  const accessGranted =
    !isApiError(access) && (access as AccessCheck).access === "granted";

  return (
    <div className="space-y-6">
      <div>
        <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
          ← All Chapters
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{chapter.title}</h1>
        <div className="flex items-center gap-4 mt-1">
          <span className="text-sm text-muted-foreground">Chapter {chapter.order}</span>
          <Link
            href={`/chapters/${id}/quiz`}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            Take Quiz →
          </Link>
        </div>
      </div>

      {accessGranted ? (
        <>
          <ChapterReader content={chapter.content} />
          <NavigationBar previousId={chapter.previous_id} nextId={chapter.next_id} />
        </>
      ) : (
        <PremiumGate featureName="This Chapter" />
      )}
    </div>
  );
}
