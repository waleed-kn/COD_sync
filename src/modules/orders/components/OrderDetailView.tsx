"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  Button,
  Card,
  Select,
  StatusBadge,
  Toast,
} from "@/shared/components/ui";
import { formatPkr } from "@/shared/lib/format";
import type { Result } from "@/shared/lib/result";
import type { OrderStatusValue } from "../schemas";
import { DeleteOrderModal } from "./DeleteOrderModal";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_OPTIONS,
  type OrderRowItem,
} from "./types";

export interface OrderHistoryItem {
  id: string;
  orderNo: string;
  product: string;
  amountPkr: number;
  status: OrderStatusValue;
  dateLabel: string;
}

export interface OrderDetailViewProps {
  order: OrderRowItem;
  history: OrderHistoryItem[];
  returnedCount: number;
  repeatReturnWarning: boolean;
  changeStatusAction: (
    id: string,
    status: OrderStatusValue
  ) => Promise<Result<{ status: OrderStatusValue }>>;
  deleteOrderAction: (id: string) => Promise<Result<{ id: string }>>;
}

export function OrderDetailView({
  order,
  history,
  returnedCount,
  repeatReturnWarning,
  changeStatusAction,
  deleteOrderAction,
}: OrderDetailViewProps) {
  const router = useRouter();
  const [status, setStatus] = React.useState<OrderStatusValue>(order.status);
  const [isUpdatingStatus, setIsUpdatingStatus] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [toast, setToast] = React.useState<{
    variant: "success" | "error";
    title: string;
    description?: string;
  } | null>(null);

  const handleStatusChange = async (nextStatus: OrderStatusValue) => {
    setIsUpdatingStatus(true);
    setToast(null);
    const res = await changeStatusAction(order.id, nextStatus);
    setIsUpdatingStatus(false);

    if (!res.ok) {
      setToast({
        variant: "error",
        title: "Could not update status",
        description: res.error,
      });
      return;
    }

    setStatus(res.data.status);
    setToast({
      variant: "success",
      title: `${order.orderNo} updated to ${ORDER_STATUS_LABELS[res.data.status]}`,
    });
    router.refresh();
  };

  const handleConfirmDelete = async () => {
    setDeleteOpen(false);
    const res = await deleteOrderAction(order.id);
    if (!res.ok) {
      setToast({
        variant: "error",
        title: "Could not delete order",
        description: res.error,
      });
      return;
    }

    router.push("/orders");
    router.refresh();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-hover"
          >
            <ArrowLeft
              className="h-3.5 w-3.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>Back to Orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="tnum text-2xl font-semibold tracking-tight text-text">
              {order.orderNo}
            </h1>
            <StatusBadge status={status} />
          </div>
          <p className="text-sm text-text-muted">
            Created {order.dateLabel} · {order.customerName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/orders/${order.id}/edit`}
            className="inline-flex h-11 sm:h-10 items-center justify-center gap-1.5 rounded-control border border-border bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-bg hover:text-text"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Edit</span>
          </Link>
          <Button
            variant="destructive"
            onClick={() => setDeleteOpen(true)}
            leftIcon={<Trash2 className="h-4 w-4" strokeWidth={1.5} />}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Repeat-return warning banner (CUS-4 / BR-7) */}
      {repeatReturnWarning && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-card border border-danger/30 bg-danger-soft/65 p-4 text-sm text-text"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-danger"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-danger">
              Repeat-return customer warning
            </p>
            <p className="mt-0.5 text-xs text-text-muted">
              This customer has{" "}
              <strong className="tnum font-semibold text-text">
                {returnedCount}
              </strong>{" "}
              returned orders on record. Confirm the order by phone before
              dispatching.
            </p>
          </div>
        </div>
      )}

      {toast && (
        <div className="flex justify-end">
          <Toast
            variant={toast.variant}
            title={toast.title}
            description={toast.description}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Order & Customer Details */}
        <Card className="space-y-5 lg:col-span-7">
          <h2 className="text-base font-semibold text-text">Order Details</h2>

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-text-muted">Customer</dt>
              <dd className="mt-1 font-medium text-text">
                {order.customerName}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-muted">Phone</dt>
              <dd className="tnum mt-1 text-text">{order.phone}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-text-muted">
                Delivery Address
              </dt>
              <dd className="mt-1 text-text">{order.address}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-muted">Product</dt>
              <dd className="mt-1 font-medium text-text">
                {order.product} × {order.quantity}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-muted">
                COD Amount
              </dt>
              <dd className="tnum mt-1 text-base font-semibold text-text">
                {formatPkr(order.amountPkr)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-muted">Courier</dt>
              <dd className="mt-1 text-text">{order.courier || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-text-muted">
                Tracking Number
              </dt>
              <dd className="tnum mt-1 font-medium text-text">
                {order.trackingNumber || "—"}
              </dd>
            </div>
          </dl>

          <div className="border-t border-border pt-4">
            <div className="max-w-xs">
              <Select
                label="Order Status"
                value={status}
                disabled={isUpdatingStatus}
                options={ORDER_STATUS_OPTIONS.map((opt) => ({
                  value: opt.value,
                  label: opt.label,
                }))}
                onChange={(e) =>
                  handleStatusChange(e.target.value as OrderStatusValue)
                }
              />
            </div>
          </div>
        </Card>

        {/* Customer Order History (CUS-3) */}
        <Card className="space-y-4 lg:col-span-5">
          <div>
            <h2 className="text-base font-semibold text-text">
              Customer History
            </h2>
            <p className="mt-0.5 text-xs text-text-muted">
              Other orders placed by {order.customerName} ({order.phone})
            </p>
          </div>

          {history.length === 0 ? (
            <p className="rounded-control border border-border bg-bg/50 p-4 text-xs text-text-muted">
              No previous orders for this customer.
            </p>
          ) : (
            <ul className="divide-y divide-border/70">
              {history.map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/orders/${item.id}`}
                    className="flex items-center justify-between gap-3 rounded-control p-1.5 -m-1.5 transition-colors hover:bg-bg/60"
                  >
                    <div className="min-w-0">
                      <p className="tnum text-xs font-semibold text-text">
                        {item.orderNo}
                      </p>
                      <p className="truncate text-xs text-text-muted">
                        {item.product} · {item.dateLabel}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={item.status} />
                      <span className="tnum text-xs font-medium text-text">
                        {formatPkr(item.amountPkr)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <DeleteOrderModal
        order={deleteOpen ? order : null}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
