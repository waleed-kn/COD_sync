"use client";

import { RouteErrorFallback } from "@/shared/components/ui";

export default function SettingsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <RouteErrorFallback
      title="Could not load settings"
      description="Something went wrong while loading your account settings. Please try again."
      onRetry={reset}
    />
  );
}
