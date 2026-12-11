import { notFound } from "next/navigation";
import { requireUser } from "@/modules/auth";
import { getOrderDetail, OrderDetailView } from "@/modules/orders";
import { NotFoundError } from "@/shared/lib/errors";
import { formatPkFullDate } from "@/shared/lib/format";
import { changeStatusAction, deleteOrderAction } from "../actions";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  let detail;
  try {
    detail = await getOrderDetail(user.id, id);
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  const orderItem = {
    id: detail.order.id,
    orderNo: `#ORD-${detail.order.orderNo}`,
    customerName: detail.order.customer.name,
    phone: detail.order.customer.phone,
    product: detail.order.product,
    quantity: detail.order.quantity,
    amountPkr: detail.order.totalAmount,
    status: detail.order.status,
    courier: detail.order.courierName ?? "",
    trackingNumber: detail.order.trackingNumber ?? "",
    address: detail.order.address,
    dateLabel: formatPkFullDate(detail.order.createdAt),
  };

  const historyItems = detail.history.map((item) => ({
    id: item.id,
    orderNo: `#ORD-${item.orderNo}`,
    product: item.product,
    amountPkr: item.totalAmount,
    status: item.status,
    dateLabel: formatPkFullDate(item.createdAt),
  }));

  return (
    <OrderDetailView
      order={orderItem}
      history={historyItems}
      returnedCount={detail.returnedCount}
      repeatReturnWarning={detail.repeatReturnWarning}
      changeStatusAction={changeStatusAction}
      deleteOrderAction={deleteOrderAction}
    />
  );
}
