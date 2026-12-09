"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/modules/auth";
import {
  applyPaid,
  previewPaid,
  processSettlement,
  type ApplyPaidResult,
  type PaidPreviewResult,
  type SkippedRow,
} from "@/modules/reconciliation";
import { AppError } from "@/shared/lib/errors";
import { fail, ok, type Result } from "@/shared/lib/result";

const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB
const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

export interface ProcessSettlementActionData {
  settlementId: string;
  skipped: SkippedRow[];
  totalRows: number;
}

export type ProcessSettlementActionState =
  Result<ProcessSettlementActionData> | null;

function handleActionError(action: string, error: unknown): Result<never> {
  if (error instanceof AppError) {
    return fail(error.message, error.fieldErrors);
  }

  console.error("[reconcile/actions]", {
    action,
    errorName: error instanceof Error ? error.name : "UnknownError",
  });

  return fail(GENERIC_ERROR_MESSAGE);
}

export async function processSettlementAction(
  _prevState: ProcessSettlementActionState,
  formData: FormData
): Promise<ProcessSettlementActionState> {
  const user = await requireUser();

  const file = formData.get("file");
  const trackingColumn = String(formData.get("trackingColumn") ?? "").trim();
  const amountColumn = String(formData.get("amountColumn") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) {
    return fail("Please choose a CSV file to upload.");
  }

  if (!file.name.toLowerCase().endsWith(".csv")) {
    return fail("Only .csv files are supported.");
  }

  if (file.size > MAX_CSV_BYTES) {
    return fail("CSV file must be 2 MB or smaller.");
  }

  if (!trackingColumn || !amountColumn) {
    return fail("Please select both Tracking Number and Settlement Amount columns.");
  }

  try {
    const csvText = await file.text();
    const result = await processSettlement(user.id, {
      fileName: file.name,
      csvText,
      mapping: {
        tracking: trackingColumn,
        amount: amountColumn,
      },
    });

    revalidatePath("/reconcile");
    return ok({
      settlementId: result.settlementId,
      skipped: result.skipped,
      totalRows: result.totalRows,
    });
  } catch (error) {
    return handleActionError("processSettlementAction", error);
  }
}

export async function previewPaidAction(
  settlementId: string
): Promise<Result<PaidPreviewResult>> {
  const user = await requireUser();

  if (!settlementId || !settlementId.trim()) {
    return fail("Invalid settlement ID.");
  }

  try {
    const preview = await previewPaid(user.id, settlementId);
    return ok(preview);
  } catch (error) {
    return handleActionError("previewPaidAction", error);
  }
}

export async function applyPaidAction(
  settlementId: string
): Promise<Result<ApplyPaidResult>> {
  const user = await requireUser();

  if (!settlementId || !settlementId.trim()) {
    return fail("Invalid settlement ID.");
  }

  try {
    const result = await applyPaid(user.id, settlementId);
    revalidatePath(`/reconcile/${settlementId}`);
    revalidatePath("/orders");
    revalidatePath("/dashboard");
    return ok(result);
  } catch (error) {
    return handleActionError("applyPaidAction", error);
  }
}
