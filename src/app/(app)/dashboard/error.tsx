"use client";

import { RouteErrorFallback } from "@/shared/components/ui";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback
      title="Could not load your dashboard"
      description="Something went wrong while fetching your store metrics. Please try again."
      onRetry={reset}
    />
  );
}
