import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, StatusBadge } from "@/shared/components/ui";
import type { RecentOrderItem } from "@/shared/mock/dashboard";

export interface RecentOrdersCardProps {
  orders: RecentOrderItem[];
}

function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export function RecentOrdersCard({ orders }: RecentOrdersCardProps) {
  return (
    <Card className="flex h-full flex-col" padded={false}>
      <div className="flex items-center justify-between gap-2 px-5 pt-5 pb-3">
        <h2 className="text-base font-semibold text-text">Recent Orders</h2>
        <Link
          href="/orders"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
        >
          <span>View all</span>
          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>

      {/* Desktop & tablet compact table (768px+) */}
      <div className="hidden md:block overflow-x-auto px-5 pb-5">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs font-medium text-text-muted">
              <th scope="col" className="py-2.5 pr-3 font-medium">
                #
              </th>
              <th scope="col" className="py-2.5 pr-3 font-medium">
                Customer
              </th>
              <th scope="col" className="py-2.5 pr-3 font-medium">
                Status
              </th>
              <th scope="col" className="py-2.5 pr-3 text-right font-medium">
                Amount
              </th>
              <th scope="col" className="py-2.5 text-right font-medium">
                Date
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="transition-colors hover:bg-bg/50"
              >
                <td className="tnum whitespace-nowrap py-3 pr-3 text-xs font-medium text-text-muted">
                  {order.orderNo}
                </td>
                <td className="py-3 pr-3 text-sm font-medium text-text">
                  {order.customerName}
                </td>
                <td className="py-3 pr-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="tnum whitespace-nowrap py-3 pr-3 text-right text-sm font-medium text-text">
                  {formatPkr(order.amountPkr)}
                </td>
                <td className="tnum whitespace-nowrap py-3 text-right text-xs text-text-muted">
                  {order.dateLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked list (< 768px) */}
      <ul className="divide-y divide-border/70 px-5 pb-4 md:hidden">
        {orders.map((order) => (
          <li
            key={order.id}
            className="flex items-center justify-between gap-3 py-3 first:pt-2 last:pb-1"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text">
                {order.customerName}
              </p>
              <p className="tnum mt-0.5 text-xs text-text-muted">
                {order.orderNo} · {order.dateLabel}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <StatusBadge status={order.status} />
              <span className="tnum text-xs font-medium text-text">
                {formatPkr(order.amountPkr)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
