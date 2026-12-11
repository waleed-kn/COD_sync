import { requireUser } from "@/modules/auth";
import { OrderForm } from "@/modules/orders";
import { createOrderAction } from "../actions";

export default async function NewOrderPage() {
  await requireUser();

  return (
    <OrderForm
      mode="create"
      backHref="/orders"
      onSubmitAction={createOrderAction}
    />
  );
}
