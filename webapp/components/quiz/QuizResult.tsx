import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { QuizResult, Quiz } from "@/lib/types";

interface QuizResultProps {
  result: QuizResult;
  quiz: Quiz;
}

export function QuizResult({ result, quiz }: QuizResultProps) {
  const isPassed = result.passed;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="text-3xl font-bold">{result.score}%</div>
        <Badge
          className={
            isPassed
              ? "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "border-red-300 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
          }
        >
          {isPassed ? "Passed" : "Failed"}
        </Badge>
      </div>
      <Progress value={result.score} className="h-3" />
      <div className="space-y-4">
        {quiz.questions.map((q, idx) => {
          const selected = result.correct_answers[idx];
          return (
            <div key={q.index} className="rounded-lg border p-4 space-y-2">
              <p className="font-medium text-sm">
                {q.index + 1}. {q.text}
              </p>
              <div className="space-y-1">
                {q.options.map((opt) => {
                  const optLetter = opt.charAt(0).toUpperCase();
                  const isCorrect = optLetter === selected?.toUpperCase();
                  return (
                    <div
                      key={opt}
                      className={`rounded px-3 py-2 text-sm ${
                        isCorrect
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                          : "text-muted-foreground"
                      }`}
                    >
                      {isCorrect ? "✓ " : "  "}
                      {opt}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
