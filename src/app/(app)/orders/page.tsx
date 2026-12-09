import { Suspense } from "react";
import { requireUser } from "@/modules/auth";
import {
  listOrders,
  OrdersSkeleton,
  OrdersView,
  SAMPLE_CSV,
} from "@/modules/orders";
import {
  changeStatusAction,
  deleteOrderAction,
  importOrdersAction,
} from "./actions";

function formatOrderDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
  }).format(date);
}

interface OrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const user = await requireUser();
  const params = await searchParams;

  const result = await listOrders(user.id, {
    q: typeof params.q === "string" ? params.q : undefined,
    status: params.status,
    courier: typeof params.courier === "string" ? params.courier : undefined,
    page: typeof params.page === "string" ? params.page : undefined,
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
    dateLabel: formatOrderDate(order.createdAt),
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
