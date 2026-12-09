import Papa from "papaparse";
import { ValidationError } from "@/shared/lib/errors";
import { normalizeTracking } from "@/shared/lib/tracking";
import type { ColumnMapping, ParsedRow, SkippedRow } from "./types";

const MAX_SETTLEMENT_ROWS = 2000;

export function parseAmount(raw: string): number | null {
  if (typeof raw !== "string") return null;

  let cleaned = raw.trim();
  if (!cleaned) return null;

  // Strip currency markers ("PKR", "Rs.", "Rs"), "/-", commas, and whitespace
  cleaned = cleaned
    .replace(/\b(?:pkr|rs)\.?/gi, "")
    .replace(/\/-/g, "")
    .replace(/[,\s]+/g, "");

  if (!cleaned) return null;

  // Accept only non-negative digits with an optional all-zero decimal part
  const match = cleaned.match(/^(\d+)(?:\.(\d+))?$/);
  if (!match) return null;

  const [, intPart, fracPart] = match;
  if (fracPart && /[1-9]/.test(fracPart)) {
    return null;
  }

  const value = Number.parseInt(intPart, 10);
  if (!Number.isSafeInteger(value) || value <= 0) {
    return null;
  }

  return value;
}

export function parseSettlementCsv(
  csvText: string,
  mapping: ColumnMapping
): { rows: ParsedRow[]; skipped: SkippedRow[]; totalRows: number } {
  const cleanText = csvText.replace(/^\uFEFF/, "");

  const parsed = Papa.parse<Record<string, unknown>>(cleanText, {
    header: true,
    skipEmptyLines: true,
  });

  const fields = parsed.meta.fields ?? [];
  const hasRenamedDuplicates = Boolean(
    parsed.meta.renamedHeaders &&
      Object.keys(parsed.meta.renamedHeaders).length > 0
  );
  const hasFieldDuplicates = new Set(fields).size !== fields.length;

  if (hasRenamedDuplicates || hasFieldDuplicates) {
    throw new ValidationError(
      "Two columns in your file have the same name. Rename one of them and upload again."
    );
  }

  const missingColumns: string[] = [];
  if (!fields.includes(mapping.tracking)) {
    missingColumns.push(mapping.tracking);
  }
  if (!fields.includes(mapping.amount)) {
    missingColumns.push(mapping.amount);
  }

  if (missingColumns.length > 0) {
    throw new ValidationError(
      `Selected column not found in CSV: ${missingColumns.join(", ")}.`
    );
  }

  if (mapping.tracking === mapping.amount) {
    throw new ValidationError("Choose two different columns.");
  }

  const dataRows = parsed.data;
  if (dataRows.length === 0) {
    throw new ValidationError("The file has no data rows.");
  }

  if (dataRows.length > MAX_SETTLEMENT_ROWS) {
    throw new ValidationError("The file has more than 2,000 rows.");
  }

  const rows: ParsedRow[] = [];
  const skipped: SkippedRow[] = [];

  dataRows.forEach((raw, index) => {
    const rowNumber = index + 2;

    const rawTracking = raw[mapping.tracking];
    const tracking = normalizeTracking(
      rawTracking == null ? "" : String(rawTracking)
    );

    if (!tracking) {
      skipped.push({
        rowNumber,
        reason: `Row ${rowNumber}: tracking number is empty`,
      });
      return;
    }

    const rawAmount = raw[mapping.amount];
    const amount = parseAmount(rawAmount == null ? "" : String(rawAmount));

    if (amount === null) {
      skipped.push({
        rowNumber,
        reason: `Row ${rowNumber}: amount is not a valid whole PKR number`,
      });
      return;
    }

    rows.push({
      rowNumber,
      tracking,
      amount,
    });
  });

  return {
    rows,
    skipped,
    totalRows: dataRows.length,
  };
}
