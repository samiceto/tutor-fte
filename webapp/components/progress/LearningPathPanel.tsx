"use client";

import { useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PremiumGate } from "@/components/premium/PremiumGate";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { clientFetch, isApiError } from "@/lib/api";
import type { LearningPathResponse, ApiError } from "@/lib/types";

interface LearningPathPanelProps {
  userId: string;
}

export function LearningPathPanel({ userId }: LearningPathPanelProps) {
  const [data, setData] = useState<LearningPathResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    const result = await clientFetch<LearningPathResponse>(
      `/premium/learning-path/${userId}/recommend`,
      userId
    );
    setLoading(false);
    if (isApiError(result)) setError(result as ApiError);
    else setData(result);
  };

  if (error?.type === "premium_required") {
    return <PremiumGate featureName="Adaptive Learning Path" />;
  }

  return (
    <Card className="h-full gap-0 py-0">
      <CardHeader className="border-b py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Compass className="size-4 text-primary" aria-hidden="true" />
          Recommended Next Steps
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 py-5">
        {!data && !error && (
          <div className="space-y-3 text-center">
            <p className="text-sm text-muted-foreground">
              Get a personalized study path based on your progress.
            </p>
            <Button className="w-full" onClick={fetchRecommendations} disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <LoadingSpinner className="h-3 w-3" />
                  Generating...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Sparkles className="size-4" aria-hidden="true" />
                  Get Recommendations
                </span>
              )}
            </Button>
          </div>
        )}

        {error && !error.type.startsWith("premium") && <ErrorMessage error={error} />}

        {data && (
          <div className="space-y-3">
            {data.recommendations.map((rec, i) => (
              <div
                key={rec.chapter_id}
                className="rounded-lg border border-border bg-card p-3.5 transition-colors hover:border-primary/30"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-accent text-xs font-semibold text-accent-foreground">
                    {i + 1}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-medium leading-snug text-foreground">{rec.chapter_title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{rec.rationale}</p>
                  </div>
                </div>
              </div>
            ))}
            <p className="text-right text-xs text-muted-foreground">
              Estimated cost: ${data.estimated_cost_usd.toFixed(4)}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
