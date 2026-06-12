"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";

const MAX_CHARS = 2000;

interface AssessmentInputProps {
  onSubmit: (answer: string) => void;
  loading: boolean;
}

export function AssessmentInput({ onSubmit, loading }: AssessmentInputProps) {
  const [text, setText] = useState("");

  const charCount = text.length;
  const isValid = charCount > 0 && charCount <= MAX_CHARS;

  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">
        Write a detailed free-form answer to receive AI feedback.
      </p>
      <Textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your answer here..."
        className="min-h-32 resize-y"
        disabled={loading}
      />
      <div className="flex items-center justify-between">
        <span
          className={`text-xs ${charCount > MAX_CHARS ? "text-red-500" : "text-muted-foreground"}`}
        >
          {charCount}/{MAX_CHARS}
        </span>
        <Button onClick={() => onSubmit(text)} disabled={!isValid || loading} size="sm">
          {loading ? (
            <span className="flex items-center gap-2">
              <LoadingSpinner className="h-3 w-3" />
              Getting feedback...
            </span>
          ) : (
            "Get AI Feedback"
          )}
        </Button>
      </div>
    </div>
  );
}
