import { describe, expect, it } from "vitest";
import { parseRange, resolveRange } from "@/modules/dashboard/range";

describe("dashboard range helpers", () => {
  it("parseRange accepts 7d, 30d, 90d and falls back to 30d for anything else", () => {
    expect(parseRange("7d")).toBe("7d");
    expect(parseRange("30d")).toBe("30d");
    expect(parseRange("90d")).toBe("90d");

    expect(parseRange("")).toBe("30d");
    expect(parseRange("1y")).toBe("30d");
    expect(parseRange(undefined)).toBe("30d");
    expect(parseRange(["7d"])).toBe("30d");
  });

  it("resolveRange computes exact Pakistan-day current and previous windows for 7d", () => {
    const now = new Date("2026-12-09T10:00:00Z");
    const resolved = resolveRange("7d", now);

    expect(resolved.days).toBe(7);
    expect(resolved.to.toISOString()).toBe("2026-12-09T19:00:00.000Z");
    expect(resolved.from.toISOString()).toBe("2026-12-02T19:00:00.000Z");
    expect(resolved.prevTo.getTime()).toBe(resolved.from.getTime());
    expect(resolved.prevFrom.toISOString()).toBe("2026-11-25T19:00:00.000Z");
  });
});
