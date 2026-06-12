"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "@/context/SessionContext";
import { clientFetch, isApiError } from "@/lib/api";
import { QuizForm } from "@/components/quiz/QuizForm";
import { QuizResult } from "@/components/quiz/QuizResult";
import { AssessmentInput } from "@/components/quiz/AssessmentInput";
import { AssessmentFeedback } from "@/components/premium/AssessmentFeedback";
import { PremiumGate } from "@/components/premium/PremiumGate";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { Quiz, QuizResult as QuizResultType, GradeResponse, ApiError } from "@/lib/types";
import Link from "next/link";

export default function QuizPage() {
  const { id } = useParams<{ id: string }>();
  const { userId, hydrated } = useSession();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [quizError, setQuizError] = useState<ApiError | null>(null);
  const [result, setResult] = useState<QuizResultType | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<ApiError | null>(null);
  const [gradeResponse, setGradeResponse] = useState<GradeResponse | null>(null);
  const [gradeError, setGradeError] = useState<ApiError | null>(null);
  const [gradeLoading, setGradeLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;
    clientFetch<Quiz>(`/quizzes/${id}`, userId).then((data) => {
      if (isApiError(data)) setQuizError(data as ApiError);
      else setQuiz(data);
    });
  }, [id, userId]);

  const handleSubmit = async (answers: string[]) => {
    if (!userId || !quiz) return;
    setSubmitLoading(true);
    setSubmitError(null);
    const data = await clientFetch<QuizResultType>(`/quizzes/${quiz.id}/submit`, userId, {
      method: "POST",
      body: JSON.stringify({ user_id: userId, answers }),
    });
    setSubmitLoading(false);
    if (isApiError(data)) setSubmitError(data as ApiError);
    else setResult(data);
  };

  const handleGrade = async (answerText: string) => {
    if (!userId || !quiz) return;
    setGradeLoading(true);
    setGradeError(null);
    const data = await clientFetch<GradeResponse>(
      `/premium/assessments/${quiz.id}/grade`,
      userId,
      {
        method: "POST",
        body: JSON.stringify({ question_index: 0, answer_text: answerText }),
      }
    );
    setGradeLoading(false);
    if (isApiError(data)) setGradeError(data as ApiError);
    else setGradeResponse(data);
  };

  if (!hydrated) {
    return <div className="py-12"><LoadingSpinner /></div>;
  }

  if (!userId) {
    return <p className="text-muted-foreground">Please set up your session first.</p>;
  }

  if (quizError) {
    return (
      <div className="space-y-4">
        <ErrorMessage error={quizError} />
        <Link href={`/chapters/${id}`} className="text-sm font-medium text-primary hover:underline">
          ← Back to Chapter
        </Link>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="py-12">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <Link
          href={`/chapters/${id}`}
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to Chapter
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Chapter Quiz</h1>
      </div>

      {!result ? (
        <QuizForm quiz={quiz} onSubmit={handleSubmit} loading={submitLoading} />
      ) : (
        <QuizResult result={result} quiz={quiz} />
      )}

      {submitError && <ErrorMessage error={submitError} />}

      {result && (
        <div className="space-y-4 border-t pt-6">
          <h2 className="text-lg font-semibold">AI Assessment (Premium)</h2>
          {!gradeResponse ? (
            <>
              <AssessmentInput onSubmit={handleGrade} loading={gradeLoading} />
              {gradeError && (
                gradeError.type === "premium_required" ? (
                  <PremiumGate featureName="AI Assessment Grading" />
                ) : (
                  <ErrorMessage error={gradeError} />
                )
              )}
            </>
          ) : (
            <AssessmentFeedback feedback={gradeResponse} />
          )}
        </div>
      )}
    </div>
  );
}
