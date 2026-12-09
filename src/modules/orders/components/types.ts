import type { SelectOption } from "@/shared/components/ui";
import type { OrderStatusValue } from "../schemas";

export interface OrderRowItem {
  id: string;
  orderNo: string;
  customerName: string;
  phone: string;
  product: string;
  quantity: number;
  amountPkr: number;
  status: OrderStatusValue;
  courier: string;
  trackingNumber: string;
  address: string;
  dateLabel: string;
}

export const ORDER_STATUS_OPTIONS: ReadonlyArray<{
  value: OrderStatusValue;
  label: string;
}> = [
  { value: "PENDING", label: "Pending" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "RETURNED", label: "Returned" },
  { value: "PAID", label: "Paid" },
];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  PENDING: "Pending",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  RETURNED: "Returned",
  PAID: "Paid",
};

export const ORDER_COURIER_OPTIONS: SelectOption[] = [
  { value: "", label: "All couriers" },
  { value: "TCS Express", label: "TCS Express" },
  { value: "Leopards Courier", label: "Leopards Courier" },
  { value: "PostEx", label: "PostEx" },
  { value: "Trax Logistics", label: "Trax Logistics" },
];
