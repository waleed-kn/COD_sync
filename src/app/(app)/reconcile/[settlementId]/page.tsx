import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/modules/auth";
import {
  getSettlementResult,
  ReconcileSkeleton,
  SettlementResultView,
  type RowStatus,
} from "@/modules/reconciliation";
import { NotFoundError } from "@/shared/lib/errors";
import { applyPaidAction, previewPaidAction } from "../actions";

const VALID_STATUSES = new Set<RowStatus>([
  "MATCHED",
  "UNMATCHED",
  "AMOUNT_MISMATCH",
  "DUPLICATE",
]);

function formatUploadedAt(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

interface SettlementDetailPageProps {
  params: Promise<{ settlementId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SettlementDetailPage({
  params,
  searchParams,
}: SettlementDetailPageProps) {
  const user = await requireUser();
  const { settlementId } = await params;
  const query = await searchParams;

  const rawStatus =
    typeof query.status === "string" ? query.status.toUpperCase() : undefined;
  const activeStatus =
    rawStatus && VALID_STATUSES.has(rawStatus as RowStatus)
      ? (rawStatus as RowStatus)
      : undefined;

  const pageRaw =
    typeof query.page === "string" ? Number.parseInt(query.page, 10) : 1;
  const page = Number.isNaN(pageRaw) || pageRaw < 1 ? 1 : pageRaw;

  const skippedRaw =
    typeof query.skipped === "string" ? Number.parseInt(query.skipped, 10) : 0;
  const skippedCount = Number.isNaN(skippedRaw) || skippedRaw < 0 ? 0 : skippedRaw;

  let data;
  try {
    data = await getSettlementResult(user.id, settlementId, {
      status: activeStatus,
      page,
      pageSize: 50,
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  return (
    <Suspense fallback={<ReconcileSkeleton />}>
      <SettlementResultView
        settlement={{
          id: data.settlement.id,
          fileName: data.settlement.fileName,
          uploadedAtLabel: formatUploadedAt(data.settlement.uploadedAt),
        }}
        counts={data.counts}
        totals={data.totals}
        rows={data.rows}
        total={data.total}
        page={data.page}
        pageSize={50}
        activeStatus={activeStatus}
        skippedCount={skippedCount}
        previewPaidAction={previewPaidAction}
        applyPaidAction={applyPaidAction}
      />
    </Suspense>
  );
}
