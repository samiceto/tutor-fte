import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { ApiError } from "@/lib/types";

const messages: Record<ApiError["type"], { title: string; description: string }> = {
  premium_required: {
    title: "Premium Required",
    description: "This feature requires a premium subscription.",
  },
  not_found: {
    title: "Not Found",
    description: "The requested resource could not be found.",
  },
  llm_unavailable: {
    title: "AI Temporarily Unavailable",
    description: "The AI service is temporarily unavailable. Please retry in a moment.",
  },
  backend_unavailable: {
    title: "Service Unavailable",
    description: "Could not connect to the backend. Please check your connection and retry.",
  },
  validation_error: {
    title: "Validation Error",
    description: "Your request contained invalid data. Please check your input and try again.",
  },
};

interface ErrorMessageProps {
  error: ApiError | null;
}

export function ErrorMessage({ error }: ErrorMessageProps) {
  if (!error) return null;
  const { title, description } = messages[error.type];
  return (
    <Alert variant="destructive">
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{error.message || description}</AlertDescription>
    </Alert>
  );
}
