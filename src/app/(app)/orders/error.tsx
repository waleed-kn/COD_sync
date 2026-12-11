"use client";

import { RouteErrorFallback } from "@/shared/components/ui";

export default function OrdersError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback
      title="Could not load orders"
      description="Something went wrong while fetching your orders. Please try again."
      onRetry={reset}
    />
  );
}
