"use client";

import * as React from "react";
import Link from "next/link";
import { StatusBadge } from "@/shared/components/ui";
import type { OrderStatusValue } from "../schemas";
import { OrderRowActions } from "./OrderRowActions";
import type { OrderRowItem } from "./types";

export interface OrdersTableProps {
  orders: OrderRowItem[];
  selectedIds: string[];
  onToggleSelectAll: () => void;
  onToggleSelectOne: (id: string) => void;
  onChangeStatus: (orderId: string, status: OrderStatusValue) => void;
  onRequestDelete: (order: OrderRowItem) => void;
}

export function OrdersTable({
  orders,
  selectedIds,
  onToggleSelectAll,
  onToggleSelectOne,
  onChangeStatus,
  onRequestDelete,
}: OrdersTableProps) {
  const allSelected =
    orders.length > 0 && orders.every((o) => selectedIds.includes(o.id));
  const someSelected =
    orders.some((o) => selectedIds.includes(o.id)) && !allSelected;

  const selectAllRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full min-w-[780px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border text-[11px] font-medium uppercase tracking-wider text-text-muted">
            <th scope="col" className="w-11 py-3.5 pl-5 pr-2">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allSelected}
                onChange={onToggleSelectAll}
                aria-label="Select all orders on this page"
                className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
              />
            </th>
            <th scope="col" className="py-3.5 px-3 font-medium">
              #
            </th>
            <th scope="col" className="py-3.5 px-3 font-medium">
              Customer
            </th>
            <th scope="col" className="py-3.5 px-3 font-medium">
              Phone
            </th>
            <th scope="col" className="py-3.5 px-3 font-medium">
              Product
            </th>
            <th scope="col" className="py-3.5 px-3 text-right font-medium">
              Amount
            </th>
            <th scope="col" className="py-3.5 px-3 font-medium">
              Status
            </th>
            <th scope="col" className="py-3.5 px-3 font-medium">
              Date
            </th>
            <th scope="col" className="py-3.5 pl-3 pr-5 text-right font-medium">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-border/70">
          {orders.map((order) => {
            const checked = selectedIds.includes(order.id);
            return (
              <tr
                key={order.id}
                className="transition-colors hover:bg-bg/55"
              >
                <td className="py-3.5 pl-5 pr-2">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleSelectOne(order.id)}
                    aria-label={`Select ${order.orderNo}`}
                    className="h-4 w-4 rounded border-border accent-primary cursor-pointer"
                  />
                </td>
                <td className="tnum whitespace-nowrap py-3.5 px-3 text-xs font-medium text-text-muted">
                  <Link
                    href={`/orders/${order.id}`}
                    className="font-medium text-primary hover:text-primary-hover hover:underline"
                  >
                    {order.orderNo}
                  </Link>
                </td>
                <td className="whitespace-nowrap py-3.5 px-3 text-sm font-medium text-text">
                  {order.customerName}
                </td>
                <td className="tnum whitespace-nowrap py-3.5 px-3 text-sm text-text-muted">
                  {order.phone}
                </td>
                <td className="whitespace-nowrap py-3.5 px-3 text-sm text-text">
                  {order.product}
                </td>
                <td className="tnum whitespace-nowrap py-3.5 px-3 text-right text-sm font-medium text-text">
                  {order.amountPkr.toLocaleString("en-PK")}
                </td>
                <td className="whitespace-nowrap py-3.5 px-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="tnum whitespace-nowrap py-3.5 px-3 text-xs text-text-muted">
                  {order.dateLabel}
                </td>
                <td className="whitespace-nowrap py-3.5 pl-3 pr-5 text-right">
                  <OrderRowActions
                    order={order}
                    onChangeStatus={onChangeStatus}
                    onRequestDelete={onRequestDelete}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
