import * as React from "react";
import { cn } from "@/shared/lib/cn";

export type OrderStatus =
  | "Pending"
  | "Shipped"
  | "Delivered"
  | "Returned"
  | "Paid"
  | "PENDING"
  | "SHIPPED"
  | "DELIVERED"
  | "RETURNED"
  | "PAID";

type NormalizedStatus = "PENDING" | "SHIPPED" | "DELIVERED" | "RETURNED" | "PAID";

const STATUS_STYLES: Record<NormalizedStatus, { label: string; className: string }> = {
  DELIVERED: {
    label: "Delivered",
    className: "bg-status-delivered-bg text-status-delivered-text",
  },
  SHIPPED: {
    label: "Shipped",
    className: "bg-status-shipped-bg text-status-shipped-text",
  },
  PENDING: {
    label: "Pending",
    className: "bg-status-pending-bg text-status-pending-text",
  },
  RETURNED: {
    label: "Returned",
    className: "bg-status-returned-bg text-status-returned-text",
  },
  PAID: {
    label: "Paid",
    className: "bg-status-paid-bg text-status-paid-text",
  },
};

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: OrderStatus;
}

export function StatusBadge({ status, className, ...props }: StatusBadgeProps) {
  const key = status.toUpperCase() as NormalizedStatus;
  const config = STATUS_STYLES[key] ?? STATUS_STYLES.PENDING;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        config.className,
        className
      )}
      {...props}
    >
      {config.label}
    </span>
  );
}
