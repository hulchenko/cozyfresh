import { afterEach, describe, expect, it } from "vitest";
import {
  formatDate,
  fromDateString,
  isCalendarDate,
  nextAvailableDate,
  toDateString,
  isBookableDate,
} from "@/lib/business-calendar";
import { freezeClock, unfreezeClock } from "../setup/clock";

// Default frozen time is Tue 2026-11-03 10:00 Edmonton.
afterEach(() => unfreezeClock());

describe("nextAvailableDate", () => {
  it("is tomorrow when the schedule is open", () => {
    freezeClock();
    expect(nextAvailableDate([])).toBe("2026-11-04");
  });

  it("moves a day on after the 5pm cutoff", () => {
    freezeClock("2026-11-03T23:00:00Z"); // 17:00 Edmonton
    expect(nextAvailableDate([])).toBe("2026-11-05");
  });

  it("skips an unavailable day", () => {
    freezeClock();
    expect(nextAvailableDate(["2026-11-04"])).toBe("2026-11-05");
  });

  it("skips Sunday", () => {
    freezeClock("2026-11-07T16:00:00Z"); // Sat 10:00, Sunday is the 8th
    expect(nextAvailableDate(["2026-11-09"])).toBe("2026-11-10");
    expect(nextAvailableDate([])).toBe("2026-11-09");
  });

  it("is null when every bookable day is unavailable", () => {
    freezeClock();
    const everyDay: string[] = [];
    const start = new Date("2026-11-01T00:00:00Z");
    for (let i = 0; i < 130; i++) {
      const day = new Date(start.getTime() + i * 86_400_000);
      everyDay.push(day.toISOString().slice(0, 10));
    }
    expect(nextAvailableDate(everyDay)).toBeNull();
  });

  it("only returns days the server would accept", async () => {
    freezeClock();
    const unavailable = ["2026-11-04", "2026-11-05"];
    const next = nextAvailableDate(unavailable)!;
    expect(isBookableDate(next)).toBe(true);
    expect(unavailable).not.toContain(next);
  });
});

describe("formatDate", () => {
  it.each([
    ["dayShort", "Thu, Nov 5"],
    ["full", "Thu, Nov 5, 2026"],
    ["short", "Nov 5"],
    ["long", "Thursday, November 5, 2026"],
  ] as const)(
    "the %s style reads %s, whatever the machine's timezone",
    (style, text) => {
      expect(formatDate("2026-11-05", style)).toBe(text);
    }
  );
});

describe("the calendar's local Date", () => {
  it("round-trips a date", () => {
    for (const day of ["2026-11-05", "2026-12-31", "2027-03-14"]) {
      expect(toDateString(fromDateString(day))).toBe(day);
    }
  });
});

describe("isCalendarDate", () => {
  it.each([
    ["2026-11-05", true],
    ["2026-02-30", false],
    ["2026-2-3", false],
    ["tomorrow", false],
    ["", false],
  ])("%j is %s", (value, expected) => {
    expect(isCalendarDate(value)).toBe(expected);
  });
});
