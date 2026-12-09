"use client";

import { AlertCircle } from "lucide-react";
import { Button, EmptyState } from "@/shared/components/ui";

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-8">
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
        title="Could not load your dashboard"
        description="Something went wrong while fetching your store metrics. Please try again."
        action={
          <Button onClick={reset} variant="primary">
            Try again
          </Button>
        }
      />
    </div>
  );
}
