"use client";

import { ErrorState } from "@/components/ui/ErrorState";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <ErrorState
        title="Unable to load this section"
        description="Please try refreshing the page or contact CGSOFT SOLUTIONS if the issue persists."
        onRetry={reset}
      />
    </div>
  );
}
