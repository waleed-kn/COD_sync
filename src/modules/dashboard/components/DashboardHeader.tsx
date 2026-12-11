import Link from "next/link";
import { cn } from "@/shared/lib/cn";
import type { RangeKey } from "../types";

export interface DashboardHeaderProps {
  greeting: string;
  firstName: string;
  activeRange: RangeKey;
}

const RANGE_OPTIONS: Array<{ key: RangeKey; label: string }> = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
];

export function DashboardHeader({
  greeting,
  firstName,
  activeRange,
}: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          {greeting}, {firstName}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Here&apos;s what&apos;s happening with your store.
        </p>
      </div>

      <nav
        aria-label="Date range"
        className="max-w-full overflow-x-auto pb-0.5 sm:pb-0"
      >
        <div className="inline-flex items-center rounded-control border border-border bg-surface p-1 shadow-card">
          {RANGE_OPTIONS.map((option) => {
            const isActive = option.key === activeRange;
            return (
              <Link
                key={option.key}
                href={`/dashboard?range=${option.key}`}
                prefetch={false}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-[36px] shrink-0 items-center justify-center whitespace-nowrap rounded-[6px] px-3 py-1.5 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-primary text-white hover:bg-primary-hover hover:text-white"
                    : "text-text-muted hover:bg-bg hover:text-text"
                )}
              >
                {option.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
