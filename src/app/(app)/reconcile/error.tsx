"use client";

import { RouteErrorFallback } from "@/shared/components/ui";

export default function ReconcileError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback
      title="Could not load reconciliation"
      description="Something went wrong while loading settlement data. Please try again."
      onRetry={reset}
    />
  );
}
