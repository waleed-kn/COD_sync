import { Suspense } from "react";
import { requireUser } from "@/modules/auth";
import {
  listOrders,
  OrdersSkeleton,
  OrdersView,
  SAMPLE_CSV,
} from "@/modules/orders";
import { formatPkShortDate } from "@/shared/lib/format";
import {
  changeStatusAction,
  deleteOrderAction,
  importOrdersAction,
} from "./actions";

interface OrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const VALID_ORDER_STATUSES = new Set([
  "PENDING",
  "SHIPPED",
  "DELIVERED",
  "RETURNED",
  "PAID",
]);

function sanitizeStatusParam(
  raw: string | string[] | undefined
): string[] | undefined {
  if (!raw) return undefined;
  const parts = (Array.isArray(raw) ? raw : [raw])
    .flatMap((v) => v.split(","))
    .map((s) => s.trim().toUpperCase())
    .filter((s) => VALID_ORDER_STATUSES.has(s));
  return parts.length > 0 ? Array.from(new Set(parts)) : undefined;
}

function sanitizePageParam(raw: string | string[] | undefined): number {
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (!val) return 1;
  const parsed = Number.parseInt(val, 10);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : 1;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const user = await requireUser();
  const params = await searchParams;

  const qRaw = typeof params.q === "string" ? params.q.trim().slice(0, 100) : undefined;

  const result = await listOrders(user.id, {
    q: qRaw || undefined,
    status: sanitizeStatusParam(params.status),
    courier: typeof params.courier === "string" ? params.courier.trim().slice(0, 60) || undefined : undefined,
    page: sanitizePageParam(params.page),
    pageSize: 20,
  });

  const rows = result.items.map((order) => ({
    id: order.id,
    orderNo: `#ORD-${order.orderNo}`,
    customerName: order.customer.name,
    phone: order.customer.phone,
    product: order.product,
    quantity: order.quantity,
    amountPkr: order.totalAmount,
    status: order.status,
    courier: order.courierName ?? "",
    trackingNumber: order.trackingNumber ?? "",
    address: order.address,
    dateLabel: formatPkShortDate(order.createdAt),
  }));

  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersView
        orders={rows}
        total={result.total}
        page={result.page}
        pageSize={result.pageSize}
        sampleCsv={SAMPLE_CSV}
        importAction={importOrdersAction}
        changeStatusAction={changeStatusAction}
        deleteOrderAction={deleteOrderAction}
      />
    </Suspense>
  );
}
