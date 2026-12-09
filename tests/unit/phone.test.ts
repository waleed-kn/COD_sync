import { describe, expect, it } from "vitest";
import { normalizePhone } from "@/shared/lib/phone";

describe("normalizePhone", () => {
  it.each([
    "0300-1234567",
    "+92 300 1234567",
    "03001234567",
    "923001234567",
    "0092 300 1234567",
    "3001234567",
  ])("normalizes %s to 923001234567", (input) => {
    expect(normalizePhone(input)).toBe("923001234567");
  });

  it.each([
    "123",
    "",
    "   ",
    "abc",
    "03001234",
    "0092300123456789",
    "13001234567",
    "+44 7700 900077",
  ])("returns null for invalid phone %j", (input) => {
    expect(normalizePhone(input)).toBeNull();
  });
});
