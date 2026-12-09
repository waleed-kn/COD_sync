export const MAX_CHAT_CHARS = 3000;
export const INITIAL_AI_CREDITS = 98;

export const DEFAULT_SAMPLE_CHAT = `Assalam o Alaikum!
Mujhe 1 black t-shirt chahiye (size L).
Address: House 12, Street 4, Phase 6, Hayatabad Peshawar.
Mera number: 0301 2345678 hai.
Total kitna hoga?`;

export interface ExtractedOrderFields {
  customerName: string;
  phone: string;
  address: string;
  product: string;
  quantity: string;
  amountPkr: string;
}

export type ExtractedFieldKey = keyof ExtractedOrderFields;

export interface MockExtractionResult {
  ok: true;
  draft: ExtractedOrderFields;
  missingFields: ExtractedFieldKey[];
}

export interface MockExtractionError {
  ok: false;
  error: string;
}

export async function mockExtractOrderFromChat(
  chatText: string
): Promise<MockExtractionResult | MockExtractionError> {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const trimmed = chatText.trim();
  if (trimmed.length < 10 || trimmed.toLowerCase().includes("trigger-error")) {
    return {
      ok: false,
      error: "Could not read this chat. You can fill the form manually.",
    };
  }

  // If it's the default sample chat, match the screenshot cleanly
  if (trimmed.includes("Hayatabad Peshawar") && trimmed.includes("0301 2345678")) {
    return {
      ok: true,
      draft: {
        customerName: "Ali Raza",
        phone: "0301 2345678",
        address: "House 12, Street 4, Phase 6, Hayatabad Peshawar",
        product: "Black T-Shirt",
        quantity: "1",
        amountPkr: "1950",
      },
      missingFields: [],
    };
  }

  // Lightweight mock extraction for custom pasted chats
  const phoneMatch = trimmed.match(/(?:\+?92|0)3\d{2}[\s-]?\d{7}/);
  const amountMatch = trimmed.match(/(?:rs\.?|pkr)\s*(\d[\d,]*)/i);
  const qtyMatch = trimmed.match(/\b(\d+)\s*(?:pcs?|pieces?|qty|x)\b/i);
  const nameMatch = trimmed.match(/(?:name|naam)\s*[:\-]\s*([^\n,]+)/i);
  const addressMatch = trimmed.match(/(?:address|pata)\s*[:\-]\s*([^\n]+)/i);
  const productMatch = trimmed.match(/(?:product|item|order)\s*[:\-]\s*([^\n,]+)/i);

  const draft: ExtractedOrderFields = {
    customerName: nameMatch?.[1]?.trim() ?? "",
    phone: phoneMatch?.[0]?.trim() ?? "",
    address: addressMatch?.[1]?.trim() ?? "",
    product: productMatch?.[1]?.trim() ?? "",
    quantity: qtyMatch?.[1] ?? "1",
    amountPkr: amountMatch?.[1]?.replace(/,/g, "") ?? "",
  };

  const missingFields = (Object.keys(draft) as ExtractedFieldKey[]).filter(
    (key) => !draft[key].trim()
  );

  return {
    ok: true,
    draft,
    missingFields,
  };
}
