import { Suspense } from "react";
import { requireUser } from "@/modules/auth";
import { OrdersSkeleton, OrdersView, SAMPLE_CSV } from "@/modules/orders";
import { MOCK_ORDERS } from "@/shared/mock/orders";
import { importOrdersAction } from "./actions";

export default async function OrdersPage() {
  await requireUser();

  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersView
        initialOrders={MOCK_ORDERS}
        sampleCsv={SAMPLE_CSV}
        importAction={importOrdersAction}
      />
    </Suspense>
  );
}
