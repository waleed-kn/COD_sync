import { notFound } from "next/navigation";
import { requireUser } from "@/modules/auth";
import { getOrderDetail, OrderForm } from "@/modules/orders";
import { NotFoundError } from "@/shared/lib/errors";
import { updateOrderAction } from "../../actions";

export default async function EditOrderPage({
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

  const boundUpdateAction = updateOrderAction.bind(null, detail.order.id);

  return (
    <OrderForm
      mode="edit"
      orderNo={`#ORD-${detail.order.orderNo}`}
      backHref={`/orders/${detail.order.id}`}
      initialValues={{
        customerName: detail.order.customer.name,
        phone: detail.order.customer.phone,
        address: detail.order.address,
        product: detail.order.product,
        quantity: String(detail.order.quantity),
        totalAmount: String(detail.order.totalAmount),
        courierName: detail.order.courierName ?? "",
        trackingNumber: detail.order.trackingNumber ?? "",
      }}
      onSubmitAction={boundUpdateAction}
    />
  );
}
