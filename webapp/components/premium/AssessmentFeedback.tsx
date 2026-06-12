import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { GradeResponse } from "@/lib/types";

interface AssessmentFeedbackProps {
  feedback: GradeResponse;
}

function scoreBadgeClass(score: number) {
  if (score >= 80)
    return "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300";
  if (score >= 40)
    return "border-yellow-300 bg-yellow-100 text-yellow-800 dark:border-yellow-900 dark:bg-yellow-950/60 dark:text-yellow-300";
  return "border-red-300 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300";
}

export function AssessmentFeedback({ feedback }: AssessmentFeedbackProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <CardTitle className="text-base">AI Feedback</CardTitle>
          <Badge className={scoreBadgeClass(feedback.score)}>{feedback.score}%</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {feedback.correct_elements.length > 0 && (
          <div>
            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 mb-1">What you got right</p>
            <ul className="space-y-1">
              {feedback.correct_elements.map((el, i) => (
                <li key={i} className="text-sm flex gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                  {el}
                </li>
              ))}
            </ul>
          </div>
        )}
        {feedback.missing_elements.length > 0 && (
          <div>
            <p className="text-sm font-medium text-red-700 dark:text-red-400 mb-1">What was missing</p>
            <ul className="space-y-1">
              {feedback.missing_elements.map((el, i) => (
                <li key={i} className="text-sm flex gap-2">
                  <span className="text-red-500 dark:text-red-400">✗</span>
                  {el}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <p className="text-sm font-medium mb-1">Explanation</p>
          <p className="text-sm text-muted-foreground">{feedback.explanation}</p>
        </div>
        <p className="text-xs text-muted-foreground">
          Estimated cost: ${feedback.estimated_cost_usd.toFixed(4)}
        </p>
      </CardContent>
    </Card>
  );
}
