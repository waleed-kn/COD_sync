import * as React from "react";
import { cn } from "@/shared/lib/cn";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-border bg-surface px-6 py-10 text-center",
        className
      )}
      {...props}
    >
      <span
        className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-control border border-border bg-bg text-text-muted"
        aria-hidden="true"
      >
        {icon}
      </span>
      <h3 className="text-base font-semibold text-text">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
