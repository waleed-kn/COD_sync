import { describe, expect, it } from "vitest";
import { normalizeTracking } from "@/shared/lib/tracking";

describe("normalizeTracking", () => {
  it("trims, removes inner whitespace, and uppercases valid tracking numbers", () => {
    expect(normalizeTracking("  tcs-884 1201  ")).toBe("TCS-8841201");
    expect(normalizeTracking("pex 442\t9104")).toBe("PEX4429104");
    expect(normalizeTracking("LEO-9921088")).toBe("LEO-9921088");
  });

  it("returns null for empty, whitespace-only, or missing input", () => {
    expect(normalizeTracking("")).toBeNull();
    expect(normalizeTracking("   \t\n ")).toBeNull();
    expect(normalizeTracking(null)).toBeNull();
    expect(normalizeTracking(undefined)).toBeNull();
  });
});
