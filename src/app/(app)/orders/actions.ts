"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/modules/auth";
import {
  changeStatus,
  createOrder,
  createOrderSchema,
  deleteOrder,
  importOrdersCsv,
  orderStatusSchema,
  updateOrder,
  updateOrderSchema,
  type ImportOrdersResult,
  type OrderStatusValue,
} from "@/modules/orders";
import { handleActionError } from "@/shared/lib/action-error";
import { fail, ok, type Result } from "@/shared/lib/result";
import { zodFieldErrors } from "@/shared/lib/zod";

const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB
const VALIDATION_ERROR_MESSAGE = "Please fix the highlighted fields.";

export type ImportOrdersActionState = Result<ImportOrdersResult> | null;

export async function createOrderAction(
  input: unknown
): Promise<Result<{ id: string }>> {
  const user = await requireUser();

  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return fail(VALIDATION_ERROR_MESSAGE, zodFieldErrors(parsed.error));
  }

  try {
    const order = await createOrder(user.id, parsed.data);
    revalidatePath("/orders");
    revalidatePath("/dashboard");
    return ok({ id: order.id });
  } catch (error) {
    return handleActionError("orders/actions", "createOrderAction", error);
  }
}

export async function updateOrderAction(
  id: string,
  input: unknown
): Promise<Result<{ id: string }>> {
  const user = await requireUser();

  if (!id || !id.trim()) {
    return fail("Invalid order ID.");
  }

  const parsed = updateOrderSchema.safeParse(input);
  if (!parsed.success) {
    return fail(VALIDATION_ERROR_MESSAGE, zodFieldErrors(parsed.error));
  }

  try {
    const order = await updateOrder(user.id, id, parsed.data);
    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/dashboard");
    return ok({ id: order.id });
  } catch (error) {
    return handleActionError("orders/actions", "updateOrderAction", error);
  }
}

export async function deleteOrderAction(
  id: string
): Promise<Result<{ id: string }>> {
  const user = await requireUser();

  if (!id || !id.trim()) {
    return fail("Invalid order ID.");
  }

  try {
    await deleteOrder(user.id, id);
    revalidatePath("/orders");
    revalidatePath("/dashboard");
    return ok({ id });
  } catch (error) {
    return handleActionError("orders/actions", "deleteOrderAction", error);
  }
}

export async function changeStatusAction(
  id: string,
  status: unknown
): Promise<Result<{ status: OrderStatusValue }>> {
  const user = await requireUser();

  if (!id || !id.trim()) {
    return fail("Invalid order ID.");
  }

  const parsed = orderStatusSchema.safeParse(status);
  if (!parsed.success) {
    return fail(VALIDATION_ERROR_MESSAGE, zodFieldErrors(parsed.error));
  }

  try {
    const nextStatus = await changeStatus(user.id, id, parsed.data);
    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/dashboard");
    return ok({ status: nextStatus });
  } catch (error) {
    return handleActionError("orders/actions", "changeStatusAction", error);
  }
}

export async function importOrdersAction(
  _prevState: ImportOrdersActionState,
  formData: FormData
): Promise<ImportOrdersActionState> {
  const user = await requireUser();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return fail("Please choose a CSV file to upload.");
  }

  if (!file.name.toLowerCase().endsWith(".csv")) {
    return fail("Only .csv files are supported.");
  }

  if (file.size > MAX_CSV_BYTES) {
    return fail("CSV file must be 2 MB or smaller.");
  }

  try {
    const csvText = await file.text();
    const result = await importOrdersCsv(user.id, csvText);
    revalidatePath("/orders");
    revalidatePath("/dashboard");
    return ok(result);
  } catch (error) {
    return handleActionError("orders/actions", "importOrdersAction", error);
  }
}
