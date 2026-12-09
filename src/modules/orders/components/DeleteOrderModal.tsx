"use client";

import { Button, Modal } from "@/shared/components/ui";
import type { MockOrder } from "@/shared/mock/orders";

export interface DeleteOrderModalProps {
  order: MockOrder | null;
  onClose: () => void;
  onConfirm: (order: MockOrder) => void;
}

export function DeleteOrderModal({
  order,
  onClose,
  onConfirm,
}: DeleteOrderModalProps) {
  return (
    <Modal
      open={Boolean(order)}
      onClose={onClose}
      title={order ? `Delete ${order.orderNo}?` : "Delete order?"}
      description="This action cannot be undone. Any linked courier settlement rows will become unmatched."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={() => order && onConfirm(order)}
            className="border-danger/30 bg-danger-soft hover:bg-danger hover:text-white"
          >
            Delete Order
          </Button>
        </>
      }
    >
      {order && (
        <div className="rounded-control border border-border bg-bg/60 p-3.5 text-sm">
          <p className="font-medium text-text">{order.customerName}</p>
          <p className="tnum mt-0.5 text-xs text-text-muted">
            {order.product} · PKR {order.amountPkr.toLocaleString("en-PK")} ·{" "}
            {order.phone}
          </p>
        </div>
      )}
    </Modal>
  );
}
