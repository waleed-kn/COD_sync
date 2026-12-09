import { ValidationError } from "@/shared/lib/errors";
import { NORMALIZED_PHONE_REGEX } from "@/shared/lib/phone";
import {
  upsertCustomer,
  upsertManyCustomers,
  type CustomerRecord,
  type UpsertCustomerInput,
} from "./repository";

function assertNormalizedPhone(phone: string): void {
  if (!NORMALIZED_PHONE_REGEX.test(phone)) {
    throw new ValidationError(
      "Phone number must be normalized to 92XXXXXXXXXX format.",
      { phone: ["Enter a valid Pakistani phone number."] }
    );
  }
}

export async function upsertCustomerByPhone(
  userId: string,
  input: UpsertCustomerInput
): Promise<CustomerRecord> {
  assertNormalizedPhone(input.phone);

  return upsertCustomer(userId, {
    name: input.name.trim(),
    phone: input.phone,
  });
}

export async function upsertManyCustomersByPhone(
  userId: string,
  items: UpsertCustomerInput[]
): Promise<Map<string, string>> {
  const sanitized = items.map((item) => {
    assertNormalizedPhone(item.phone);
    return {
      name: item.name.trim(),
      phone: item.phone,
    };
  });

  if (sanitized.length === 0) {
    return new Map<string, string>();
  }

  return upsertManyCustomers(userId, sanitized);
}
