import { Calendar } from "lucide-react";

export interface DashboardHeaderProps {
  sellerName: string;
  dateRangeLabel: string;
}

function getGreetingForKarachi(): string {
  const hourString = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    hour12: false,
  }).format(new Date());

  const hour = Number.parseInt(hourString, 10);
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardHeader({
  sellerName,
  dateRangeLabel,
}: DashboardHeaderProps) {
  const greeting = getGreetingForKarachi();

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-text">
          {greeting}, {sellerName}
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      <div className="hidden sm:inline-flex shrink-0 items-center gap-2 rounded-control border border-border bg-surface px-3.5 py-2 text-xs font-medium text-text-muted shadow-card">
        <Calendar
          className="h-4 w-4 text-text-faint"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <span className="tnum">{dateRangeLabel}</span>
      </div>
    </div>
  );
}
