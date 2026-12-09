import Papa from "papaparse";
import { ValidationError } from "@/shared/lib/errors";
import { createOrderSchema, type OrderInput } from "./schemas";

const MAX_CSV_ROWS = 2000;

type OrderField =
  | "customerName"
  | "phone"
  | "address"
  | "product"
  | "quantity"
  | "totalAmount"
  | "courierName"
  | "trackingNumber";

const HEADER_ALIASES: Record<OrderField, readonly string[]> = {
  customerName: ["customername", "customer", "name"],
  phone: ["phone", "phonenumber", "mobile", "contact"],
  address: ["address"],
  product: ["product", "item"],
  quantity: ["quantity", "qty"],
  totalAmount: ["totalamount", "amount", "total", "price", "codamount"],
  courierName: ["courier", "couriername"],
  trackingNumber: ["trackingnumber", "tracking", "trackingno", "cn", "cnnumber"],
};

const REQUIRED_FIELDS: ReadonlyArray<{ field: OrderField; label: string }> = [
  { field: "customerName", label: "Customer Name" },
  { field: "phone", label: "Phone" },
  { field: "address", label: "Address" },
  { field: "product", label: "Product" },
  { field: "quantity", label: "Quantity" },
  { field: "totalAmount", label: "Total Amount" },
];

export interface ValidCsvRow {
  rowNumber: number;
  data: OrderInput;
}

export interface CsvRowError {
  rowNumber: number;
  reason: string;
}

export interface ParsedOrdersCsv {
  validRows: ValidCsvRow[];
  errors: CsvRowError[];
}

export const SAMPLE_CSV = [
  "Customer Name,Phone Number,Address,Product,Quantity,Total Amount,Courier,Tracking Number",
  '"Ayesha Khan","0301-2345678","House 14, Block C, Model Town, Lahore","Unstitched Lawn Suit",1,2800,"TCS Express","TCS-8841201"',
  '"Usman Ali","+92 321 9876543","Flat 6, Clifton Block 4, Karachi","Running Sneakers",1,4200,"PostEx","PEX-4429104"',
  '"Ali Raza","03331112233","House 12, Street 4, Phase 6, Hayatabad, Peshawar","Black Cotton T-Shirt",2,3600,"Leopards Courier","LEO-9921088"',
].join("\n");

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

function buildHeaderMap(
  fields: string[]
): Partial<Record<OrderField, string>> {
  const normalizedToRaw = new Map<string, string>();
  for (const raw of fields) {
    const norm = normalizeHeader(raw);
    if (norm && !normalizedToRaw.has(norm)) {
      normalizedToRaw.set(norm, raw);
    }
  }

  const map: Partial<Record<OrderField, string>> = {};
  (Object.keys(HEADER_ALIASES) as OrderField[]).forEach((field) => {
    for (const alias of HEADER_ALIASES[field]) {
      const matched = normalizedToRaw.get(alias);
      if (matched) {
        map[field] = matched;
        break;
      }
    }
  });

  return map;
}

export function parseOrdersCsv(csvText: string): ParsedOrdersCsv {
  const cleanText = csvText.replace(/^\uFEFF/, "");

  const parsed = Papa.parse<Record<string, unknown>>(cleanText, {
    header: true,
    skipEmptyLines: true,
  });

  const rows = parsed.data;
  if (rows.length === 0) {
    throw new ValidationError("CSV is empty.");
  }

  if (rows.length > MAX_CSV_ROWS) {
    throw new ValidationError("CSV has more than 2000 rows.");
  }

  const headerFields = parsed.meta.fields ?? [];
  const headerMap = buildHeaderMap(headerFields);

  const missingLabels = REQUIRED_FIELDS.filter(
    ({ field }) => !headerMap[field]
  ).map(({ label }) => label);

  if (missingLabels.length > 0) {
    throw new ValidationError(
      `Missing required columns: ${missingLabels.join(", ")}.`
    );
  }

  const validRows: ValidCsvRow[] = [];
  const errors: CsvRowError[] = [];
  const seenTrackings = new Set<string>();

  rows.forEach((raw, index) => {
    const rowNumber = index + 2;

    const candidate = {
      customerName: String(raw[headerMap.customerName!] ?? ""),
      phone: String(raw[headerMap.phone!] ?? ""),
      address: String(raw[headerMap.address!] ?? ""),
      product: String(raw[headerMap.product!] ?? ""),
      quantity: raw[headerMap.quantity!],
      totalAmount: raw[headerMap.totalAmount!],
      courierName: headerMap.courierName
        ? String(raw[headerMap.courierName] ?? "")
        : undefined,
      trackingNumber: headerMap.trackingNumber
        ? String(raw[headerMap.trackingNumber] ?? "")
        : undefined,
    };

    const result = createOrderSchema.safeParse(candidate);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const msg = firstIssue?.message ?? "Invalid row data";
      errors.push({
        rowNumber,
        reason: `Row ${rowNumber}: ${msg}`,
      });
      return;
    }

    const tracking = result.data.trackingNumber;
    if (tracking) {
      if (seenTrackings.has(tracking)) {
        errors.push({
          rowNumber,
          reason: "Duplicate tracking number in this file",
        });
        return;
      }
      seenTrackings.add(tracking);
    }

    validRows.push({
      rowNumber,
      data: result.data,
    });
  });

  return { validRows, errors };
}
