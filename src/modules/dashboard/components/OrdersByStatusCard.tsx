import { Card } from "@/shared/components/ui";
import { cn } from "@/shared/lib/cn";
import type { StatusBreakdownItem } from "./ui-types";

export interface OrdersByStatusCardProps {
  items: StatusBreakdownItem[];
}

const STATUS_BAR_STYLES: Record<
  StatusBreakdownItem["status"],
  { track: string; fill: string; label: string }
> = {
  PENDING: {
    track: "bg-status-pending-bg",
    fill: "bg-status-pending-text",
    label: "text-status-pending-text",
  },
  SHIPPED: {
    track: "bg-status-shipped-bg",
    fill: "bg-status-shipped-text",
    label: "text-status-shipped-text",
  },
  DELIVERED: {
    track: "bg-status-delivered-bg",
    fill: "bg-status-delivered-text",
    label: "text-status-delivered-text",
  },
  PAID: {
    track: "bg-status-paid-bg",
    fill: "bg-status-paid-text",
    label: "text-status-paid-text",
  },
  RETURNED: {
    track: "bg-status-returned-bg",
    fill: "bg-status-returned-text",
    label: "text-status-returned-text",
  },
};

export function OrdersByStatusCard({ items }: OrdersByStatusCardProps) {
  const maxCount = items.reduce((max, item) => Math.max(max, item.count), 0);

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-base font-semibold text-text">Orders by Status</h2>
        <p className="mt-0.5 text-xs text-text-muted">
          Distribution across the selected period.
        </p>
      </div>

      <ul className="space-y-3" aria-label="Orders by status breakdown">
        {items.map((item) => {
          const style = STATUS_BAR_STYLES[item.status];
          const widthPct =
            maxCount > 0 && item.count > 0
              ? Math.max(4, Math.round((item.count / maxCount) * 100))
              : 0;

          return (
            <li key={item.status} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className={cn("font-medium", style.label)}>
                  {item.label}
                </span>
                <span className="tnum font-semibold text-text">
                  {item.count.toLocaleString("en-PK")}
                </span>
              </div>
              <div
                className={cn(
                  "h-2 w-full overflow-hidden rounded-full",
                  style.track
                )}
                role="presentation"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-150",
                    style.fill
                  )}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
