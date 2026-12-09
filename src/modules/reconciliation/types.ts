export type RowStatus =
  | "MATCHED"
  | "UNMATCHED"
  | "AMOUNT_MISMATCH"
  | "DUPLICATE";

export type ParsedRow = {
  rowNumber: number;
  tracking: string;
  amount: number;
};

export type SkippedRow = {
  rowNumber: number;
  reason: string;
};

export type OrderRef = {
  id: string;
  orderNo: number;
  trackingNumber: string;
  totalAmount: number;
  status: string;
  customerName: string;
};

export type ClassifiedRow = {
  rowNumber: number;
  tracking: string;
  amount: number;
  status: RowStatus;
  orderId: string | null;
  expectedAmount: number | null;
};

export type ColumnMapping = {
  tracking: string;
  amount: string;
};
