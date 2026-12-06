"use client";

import { ErrorState } from "@/components/ui/ErrorState";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full">
        <ErrorState
          title="Unable to load page"
          description="An unexpected error occurred while rendering this page. Please try again."
          onRetry={reset}
        />
      </div>
    </div>
  );
}
