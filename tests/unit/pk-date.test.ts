import { describe, expect, it } from "vitest";
import {
  addDays,
  listPkDayKeys,
  pkDateKey,
  startOfPakistanDay,
} from "@/shared/lib/pk-date";

describe("pk-date helpers", () => {
  it("computes startOfPakistanDay across UTC midnight boundary", () => {
    expect(
      startOfPakistanDay(new Date("2026-12-09T20:30:00Z")).toISOString()
    ).toBe("2026-12-09T19:00:00.000Z");

    expect(
      startOfPakistanDay(new Date("2026-12-09T10:00:00Z")).toISOString()
    ).toBe("2026-12-08T19:00:00.000Z");
  });

  it("formats pkDateKey in Asia/Karachi time", () => {
    expect(pkDateKey(new Date("2026-12-08T19:30:00Z"))).toBe("2026-12-09");
    expect(pkDateKey(new Date("2026-12-08T18:59:00Z"))).toBe("2026-12-08");
  });

  it("adds whole days with addDays", () => {
    const base = new Date("2026-12-08T19:00:00Z");
    expect(addDays(base, 3).toISOString()).toBe("2026-12-11T19:00:00.000Z");
    expect(addDays(base, -1).toISOString()).toBe("2026-12-07T19:00:00.000Z");
  });

  it("lists consecutive Pakistan day keys across a month and year boundary", () => {
    const start = new Date("2026-12-30T10:00:00Z"); // 15:00 PKT on 2026-12-30
    expect(listPkDayKeys(start, 4)).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
    expect(listPkDayKeys(start, 0)).toEqual([]);
  });
});
