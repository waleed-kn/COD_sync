"use client";

import { AlertCircle } from "lucide-react";
import { Button, EmptyState } from "@/shared/components/ui";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-10">
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
        title="Something went wrong"
        description="We couldn't load this screen right now. Please try again."
        action={<Button onClick={reset}>Try again</Button>}
      />
    </div>
  );
}
