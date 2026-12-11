import { afterEach, describe, expect, it } from "vitest";
import {
  addDays,
  businessDate,
  formatDate,
  fromDateString,
  isBookableDate,
  isCalendarDate,
  isSunday,
  nextAvailableDate,
  toDateString,
} from "@/lib/business-calendar";
import { bookingSubmissionSchema } from "@/lib/validation";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { makeSubmission } from "../helpers/fixtures";

// Business timezone is America/Edmonton, UTC-6 all year (Alberta Time).
// Default frozen time is Tue 2026-11-03 10:00 Edmonton (16:00Z).

afterEach(() => unfreezeClock());

describe("businessDate", () => {
  it.each([
    ["2026-11-04T05:30:00Z", "2026-11-03"], // 23:30 Edmonton
    ["2026-11-04T05:59:59Z", "2026-11-03"],
    ["2026-11-04T06:00:00Z", "2026-11-04"], // 00:00 Edmonton
    ["2026-11-04T07:30:00Z", "2026-11-04"],
  ])("DT-08 %s is %s in Edmonton, not UTC", (iso, expected) => {
    expect(businessDate(new Date(iso))).toBe(expected);
  });

  it.each([
    ["2026-11-01T05:59:00Z", "2026-10-31"], // 23:59 Edmonton
    ["2026-11-01T06:00:00Z", "2026-11-01"],
    ["2027-03-14T05:59:00Z", "2027-03-13"],
    ["2027-03-14T06:00:00Z", "2027-03-14"],
  ])("DT-09 %s is %s: no clock change shifts the date", (iso, expected) => {
    expect(businessDate(new Date(iso))).toBe(expected);
  });
});

describe("isBookableDate: notice cutoff at 5pm Edmonton", () => {
  it("DT-01 at 16:59 tomorrow is bookable", () => {
    freezeClock("2026-11-03T22:59:00Z");
    expect(isBookableDate("2026-11-04")).toBe(true);
  });

  it("DT-02 at 17:00 tomorrow is closed and the day after is the earliest", () => {
    freezeClock("2026-11-03T23:00:00Z");
    expect(isBookableDate("2026-11-04")).toBe(false);
    expect(isBookableDate("2026-11-05")).toBe(true);
  });

  it("DT-02 the cutoff resets after midnight", () => {
    freezeClock("2026-11-04T06:00:00Z"); // 00:00 Wed
    expect(isBookableDate("2026-11-05")).toBe(true);
  });

  it("DT-02 before the cutoff on a Saturday, Sunday is still closed", () => {
    freezeClock("2026-11-07T16:00:00Z"); // Sat 10:00
    expect(isBookableDate("2026-11-08")).toBe(false); // Sunday
    expect(isBookableDate("2026-11-09")).toBe(true);
  });
});

describe("isBookableDate: range and weekdays", () => {
  it("DT-03 today and the past are never bookable", () => {
    freezeClock();
    for (const date of ["2026-11-03", "2026-11-02", "2025-01-01"]) {
      expect(isBookableDate(date), date).toBe(false);
    }
  });

  it("DT-04 Sundays are closed, Monday to Saturday are open", () => {
    freezeClock();
    expect(isBookableDate("2026-11-07")).toBe(true); // Sat
    expect(isBookableDate("2026-11-08")).toBe(false); // Sun
    expect(isBookableDate("2026-11-09")).toBe(true); // Mon
  });

  it("DT-06 the last bookable day is exactly three months out", () => {
    freezeClock();
    expect(isBookableDate("2027-02-03")).toBe(true);
    expect(isBookableDate("2027-02-04")).toBe(false);
  });

  it("DT-07 a month-end start clamps to the end of the target month", () => {
    freezeClock("2026-08-31T16:00:00Z"); // Aug 31 + 3 months has no Nov 31
    expect(isBookableDate("2026-11-30")).toBe(true);
    expect(isBookableDate("2026-12-01")).toBe(false);
  });

  it.each([
    "2026-13-45",
    "2026-02-30",
    "",
    "2026-1-1",
    "2026-11-05T10:00:00Z",
    "not a date",
  ])("DT-10 %j is rejected without throwing", (date) => {
    freezeClock();
    expect(isBookableDate(date)).toBe(false);
  });
});

describe("submission date validation", () => {
  const parse = (selectedDate: unknown) =>
    bookingSubmissionSchema.safeParse(makeSubmission({ selectedDate }));
  const rejectsDate = (selectedDate: unknown) => {
    const result = parse(selectedDate);
    return (
      !result.success &&
      result.error.issues.some((i) => i.path[0] === "selectedDate")
    );
  };

  it.each([
    "2026-13-45",
    "2026-02-30",
    "2027-02-29",
    "",
    "2026-1-1",
    "2026-11-05T10:00:00Z",
  ])("DT-10 rejects %j", (date) => {
    expect(rejectsDate(date)).toBe(true);
  });

  it("DT-10 rejects null and missing dates", () => {
    expect(rejectsDate(null)).toBe(true);
    expect(rejectsDate(undefined)).toBe(true);
  });

  it("DT-11 accepts a real leap day and rejects a fake one", () => {
    expect(rejectsDate("2028-02-29")).toBe(false);
    expect(rejectsDate("2027-02-29")).toBe(true);
  });
});

describe("addDays", () => {
  it.each([
    ["2026-12-31", 1, "2027-01-01"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2027-02-28", 1, "2027-03-01"],
    ["2026-03-01", -1, "2026-02-28"],
    ["2026-11-01", 0, "2026-11-01"],
    ["2026-11-01", 30, "2026-12-01"],
  ])("DT-12 %s %+i days is %s", (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });
});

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

  it("only returns days the server would accept", () => {
    freezeClock();
    const unavailable = ["2026-11-04", "2026-11-05"];
    const next = nextAvailableDate(unavailable)!;
    expect(isBookableDate(next)).toBe(true);
    expect(unavailable).not.toContain(next);
  });
});

describe("day formatting", () => {
  it("shows a short weekday and date, whatever the machine's timezone", () => {
    expect(formatDate("2026-11-05", "dayShort")).toBe("Thu, Nov 5");
    expect(formatDate("2027-01-01", "dayShort")).toBe("Fri, Jan 1");
  });

  it("round-trips a date through the calendar's local Date", () => {
    for (const day of ["2026-11-05", "2026-12-31", "2027-03-14"]) {
      expect(toDateString(fromDateString(day))).toBe(day);
    }
  });
});

describe("formatDate styles", () => {
  it("writes each style from the same date", () => {
    expect(formatDate("2026-11-14", "withYear")).toBe("Sat, Nov 14, 2026");
    expect(formatDate("2026-11-05", "short")).toBe("Nov 5");
    expect(formatDate("2026-11-14", "long")).toBe(
      "Saturday, November 14, 2026"
    );
  });
});

describe("isCalendarDate and isSunday", () => {
  it("accepts real dates only", () => {
    expect(isCalendarDate("2028-02-29")).toBe(true);
    expect(isCalendarDate("2027-02-29")).toBe(false);
    expect(isCalendarDate("2026-1-1")).toBe(false);
  });

  it("finds Sundays", () => {
    expect(isSunday("2026-11-08")).toBe(true);
    expect(isSunday("2026-11-09")).toBe(false);
  });
});
