import * as React from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/shared/lib/cn";

export type StatCardTone = "primary" | "accent" | "danger" | "sand";

export interface StatCardTrend {
  direction: "up" | "down";
  value: string;
  label?: string;
}

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  tone?: StatCardTone;
  trend?: StatCardTrend;
}

const TONE_CLASSES: Record<StatCardTone, string> = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent",
  danger: "bg-danger-soft text-danger",
  sand: "bg-sand/60 text-text",
};

export function StatCard({
  label,
  value,
  icon,
  tone = "primary",
  trend,
  className,
  ...props
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-card border border-border bg-surface p-4 shadow-card",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-control",
            TONE_CLASSES[tone]
          )}
          aria-hidden="true"
        >
          {icon}
        </span>
        <span className="text-xs font-medium leading-snug text-text-muted">
          {label}
        </span>
      </div>

      <div className="mt-3 min-w-0">
        <p className="tnum break-words text-lg font-semibold tracking-tight text-text sm:text-2xl">
          {value}
        </p>

        {trend && (
          <p className="mt-1.5 flex flex-wrap items-center gap-1 text-xs">
            <span
              className={cn(
                "tnum inline-flex items-center gap-0.5 font-medium",
                trend.direction === "up" ? "text-primary" : "text-danger"
              )}
            >
              {trend.direction === "up" ? (
                <ArrowUp
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : (
                <ArrowDown
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              )}
              {trend.value}
            </span>
            {trend.label && (
              <span className="text-text-muted">{trend.label}</span>
            )}
          </p>
        )}
      </div>
    </div>
  );
}
