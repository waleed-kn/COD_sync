"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

export interface RouteErrorFallbackProps {
  title: string;
  description: string;
  onRetry: () => void;
}

export function RouteErrorFallback({
  title,
  description,
  onRetry,
}: RouteErrorFallbackProps) {
  return (
    <div className="py-8">
      <EmptyState
        icon={<AlertCircle className="h-5 w-5 text-danger" strokeWidth={1.5} />}
        title={title}
        description={description}
        action={
          <Button onClick={onRetry} variant="primary">
            Try again
          </Button>
        }
      />
    </div>
  );
}
