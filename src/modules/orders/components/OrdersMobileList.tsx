"use client";

import { Card, StatusBadge } from "@/shared/components/ui";
import type { OrderStatusValue } from "../schemas";
import { OrderRowActions } from "./OrderRowActions";
import type { OrderRowItem } from "./types";

export interface OrdersMobileListProps {
  orders: OrderRowItem[];
  onChangeStatus: (orderId: string, status: OrderStatusValue) => void;
  onRequestDelete: (order: OrderRowItem) => void;
}

export function OrdersMobileList({
  orders,
  onChangeStatus,
  onRequestDelete,
}: OrdersMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {orders.map((order) => (
        <Card key={order.id} className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="tnum text-xs font-semibold text-text">
                {order.orderNo}
              </span>
              <span className="text-text-faint" aria-hidden="true">
                ·
              </span>
              <span className="tnum text-xs text-text-muted">
                {order.dateLabel}
              </span>
            </div>

            <div className="-mr-2 -mt-2">
              <OrderRowActions
                order={order}
                onChangeStatus={onChangeStatus}
                onRequestDelete={onRequestDelete}
              />
            </div>
          </div>

          <div className="mt-1.5">
            <p className="truncate text-sm font-medium text-text">
              {order.customerName}
            </p>
            <p className="truncate text-xs text-text-muted">
              {order.product} · <span className="tnum">{order.phone}</span>
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
            <StatusBadge status={order.status} />
            <span className="tnum text-sm font-semibold text-text">
              PKR {order.amountPkr.toLocaleString("en-PK")}
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}
