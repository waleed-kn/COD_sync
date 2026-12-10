import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCountAttemptsSince = vi.fn();
const mockAddAttempt = vi.fn();
const mockClearAttempts = vi.fn();
const mockDeleteAttemptsOlderThan = vi.fn();

vi.mock("@/modules/auth/repository", () => ({
  countAttemptsSince: (...args: unknown[]) => mockCountAttemptsSince(...args),
  addAttempt: (...args: unknown[]) => mockAddAttempt(...args),
  clearAttempts: (...args: unknown[]) => mockClearAttempts(...args),
  deleteAttemptsOlderThan: (...args: unknown[]) =>
    mockDeleteAttemptsOlderThan(...args),
}));

import {
  clearFailures,
  getClientIp,
  isBlocked,
  loginThrottleKey,
  recordFailure,
} from "@/modules/auth/throttle";

describe("auth throttle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows attempts under the limit for LOGIN (7/8) and REGISTER (9/10)", async () => {
    const now = new Date("2026-12-10T14:00:00Z");

    mockCountAttemptsSince.mockResolvedValueOnce(7);
    expect(await isBlocked("LOGIN", "1.2.3.4|user@test.pk", now)).toBe(false);
    expect(mockCountAttemptsSince).toHaveBeenLastCalledWith(
      "LOGIN",
      "1.2.3.4|user@test.pk",
      new Date("2026-12-10T13:45:00.000Z")
    );

    mockCountAttemptsSince.mockResolvedValueOnce(9);
    expect(await isBlocked("REGISTER", "1.2.3.4", now)).toBe(false);
    expect(mockCountAttemptsSince).toHaveBeenLastCalledWith(
      "REGISTER",
      "1.2.3.4",
      new Date("2026-12-10T13:00:00.000Z")
    );
  });

  it("blocks attempts at or above the limit for LOGIN (8) and REGISTER (10)", async () => {
    const now = new Date("2026-12-10T14:00:00Z");

    mockCountAttemptsSince.mockResolvedValueOnce(8);
    expect(await isBlocked("LOGIN", "1.2.3.4|user@test.pk", now)).toBe(true);

    mockCountAttemptsSince.mockResolvedValueOnce(10);
    expect(await isBlocked("REGISTER", "1.2.3.4", now)).toBe(true);
  });

  it("clears failures on success", async () => {
    await clearFailures("LOGIN", "1.2.3.4|user@test.pk");
    expect(mockClearAttempts).toHaveBeenCalledWith(
      "LOGIN",
      "1.2.3.4|user@test.pk"
    );
  });

  it("records a failure and cleans attempts older than 24 hours", async () => {
    const now = new Date("2026-12-10T14:00:00Z");
    await recordFailure("LOGIN", "1.2.3.4|user@test.pk", now);

    expect(mockAddAttempt).toHaveBeenCalledWith(
      "LOGIN",
      "1.2.3.4|user@test.pk"
    );
    expect(mockDeleteAttemptsOlderThan).toHaveBeenCalledWith(
      new Date("2026-12-09T14:00:00.000Z")
    );
  });

  it("extracts client IP and normalizes login throttle keys", () => {
    const forwardedHeaders = new Headers({
      "x-forwarded-for": " 203.0.113.10 , 10.0.0.1 ",
      "x-real-ip": "198.51.100.5",
    });
    expect(getClientIp(forwardedHeaders)).toBe("203.0.113.10");

    const realIpHeaders = new Headers({ "x-real-ip": "198.51.100.5" });
    expect(getClientIp(realIpHeaders)).toBe("198.51.100.5");

    expect(getClientIp(new Headers())).toBe("unknown");
    expect(getClientIp(undefined)).toBe("unknown");

    expect(loginThrottleKey("203.0.113.10", "  User@Example.COM ")).toBe(
      "203.0.113.10|user@example.com"
    );
  });
});
