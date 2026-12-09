import { describe, expect, it } from "vitest";
import { changePct } from "@/modules/dashboard/trend";

describe("dashboard changePct", () => {
  it("computes rounded percentage change and returns null when previous is 0", () => {
    expect(changePct(6, 7)).toBe(-14);
    expect(changePct(10, 5)).toBe(100);
    expect(changePct(3, 0)).toBeNull();
    expect(changePct(0, 0)).toBeNull();
    expect(changePct(0, 4)).toBe(-100);
  });
});
