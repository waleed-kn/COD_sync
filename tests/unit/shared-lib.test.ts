import { describe, expect, it, vi } from "vitest";
import { handleActionError } from "@/shared/lib/action-error";
import { ConflictError, ValidationError } from "@/shared/lib/errors";
import {
  formatNumberPk,
  formatPkFullDate,
  formatPkShortDate,
  formatPkr,
} from "@/shared/lib/format";

describe("shared format helpers", () => {
  it("formats PKR currency and numbers in en-PK", () => {
    expect(formatNumberPk(182400)).toBe("182,400");
    expect(formatPkr(2800)).toBe("PKR 2,800");
    expect(formatPkr(0)).toBe("PKR 0");
  });

  it("formats dates in Asia/Karachi time", () => {
    // 2026-12-08T19:30:00Z is 2026-12-09 00:30 PKT
    const date = new Date("2026-12-08T19:30:00Z");
    expect(formatPkShortDate(date)).toBe("09 Dec");
    expect(formatPkFullDate(date)).toBe("09 Dec 2026");
  });
});

describe("shared handleActionError", () => {
  it("returns message and fieldErrors for AppError subclasses without logging", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const err = new ValidationError("Bad input", { phone: ["Invalid phone"] });
    const res = handleActionError("orders/actions", "createOrder", err);

    expect(res).toEqual({
      ok: false,
      error: "Bad input",
      fieldErrors: { phone: ["Invalid phone"] },
    });
    expect(spy).not.toHaveBeenCalled();

    const conflict = handleActionError(
      "auth/actions",
      "register",
      new ConflictError("Already exists")
    );
    expect(conflict).toEqual({ ok: false, error: "Already exists" });
    spy.mockRestore();
  });

  it("logs non-PII metadata and returns generic fallback for unknown errors", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = handleActionError(
      "orders/actions",
      "deleteOrder",
      new Error("raw database details")
    );

    expect(res).toEqual({
      ok: false,
      error: "Something went wrong. Please try again.",
    });
    expect(spy).toHaveBeenCalledWith("[orders/actions]", {
      action: "deleteOrder",
      errorName: "Error",
      code: undefined,
    });
    spy.mockRestore();
  });
});
