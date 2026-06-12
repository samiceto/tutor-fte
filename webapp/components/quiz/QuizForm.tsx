"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { Quiz } from "@/lib/types";

interface QuizFormProps {
  quiz: Quiz;
  onSubmit: (answers: string[]) => void;
  loading?: boolean;
}

export function QuizForm({ quiz, onSubmit, loading = false }: QuizFormProps) {
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const allAnswered = quiz.questions.every((q) => answers[q.index] !== undefined);

  const handleSubmit = () => {
    const ordered = quiz.questions.map((q) => answers[q.index] ?? "");
    onSubmit(ordered);
  };

  return (
    <div className="space-y-6">
      {quiz.questions.map((q) => (
        <div key={q.index} className="space-y-2">
          <p className="font-medium text-foreground">
            {q.index + 1}. {q.text}
          </p>
          <div className="space-y-1">
            {q.options.map((opt) => {
              const optLetter = opt.charAt(0).toUpperCase();
              const selected = answers[q.index] === optLetter;
              return (
                <label
                  key={opt}
                  className={`flex items-center gap-3 cursor-pointer rounded-lg border p-3 text-sm transition-colors ${
                    selected
                      ? "border-primary/50 bg-accent text-accent-foreground"
                      : "border-border bg-card hover:bg-muted/60"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${q.index}`}
                    value={optLetter}
                    checked={selected}
                    onChange={() => setAnswers((a) => ({ ...a, [q.index]: optLetter }))}
                    className="accent-primary"
                    disabled={loading}
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        </div>
      ))}
      <Button onClick={handleSubmit} disabled={!allAnswered || loading} className="w-full sm:w-auto">
        {loading ? (
          <span className="flex items-center gap-2">
            <LoadingSpinner className="h-4 w-4" />
            Submitting...
          </span>
        ) : (
          "Submit Quiz"
        )}
      </Button>
    </div>
  );
}
