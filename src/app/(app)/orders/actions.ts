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
import { AppError } from "@/shared/lib/errors";
import { fail, ok, type Result } from "@/shared/lib/result";
import { zodFieldErrors } from "@/shared/lib/zod";

const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB
const VALIDATION_ERROR_MESSAGE = "Please fix the highlighted fields.";
const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

export type ImportOrdersActionState = Result<ImportOrdersResult> | null;

function handleActionError(action: string, error: unknown): Result<never> {
  if (error instanceof AppError) {
    return fail(error.message, error.fieldErrors);
  }

  console.error("[orders/actions]", {
    action,
    errorName: error instanceof Error ? error.name : "UnknownError",
  });

  return fail(GENERIC_ERROR_MESSAGE);
}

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
    return ok({ id: order.id });
  } catch (error) {
    return handleActionError("createOrderAction", error);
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
    return ok({ id: order.id });
  } catch (error) {
    return handleActionError("updateOrderAction", error);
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
    return ok({ id });
  } catch (error) {
    return handleActionError("deleteOrderAction", error);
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
    return ok({ status: nextStatus });
  } catch (error) {
    return handleActionError("changeStatusAction", error);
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
    return ok(result);
  } catch (error) {
    return handleActionError("importOrdersAction", error);
  }
}
