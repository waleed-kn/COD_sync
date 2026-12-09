export const MAX_CHAT_CHARS = 3000;
export const DAILY_AI_QUOTA = 50;

export interface ExtractedOrderFields {
  customerName: string;
  phone: string;
  address: string;
  product: string;
  quantity: string;
  amountPkr: string;
}

export type ExtractedFieldKey = keyof ExtractedOrderFields;
