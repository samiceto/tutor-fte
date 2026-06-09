"use client";

import { Button } from "@/components/ui/button";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

export default function RootError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <ErrorMessage
        error={{ type: "backend_unavailable", message: "Service temporarily unavailable." }}
      />
      <Button onClick={reset}>Retry</Button>
    </div>
  );
}
