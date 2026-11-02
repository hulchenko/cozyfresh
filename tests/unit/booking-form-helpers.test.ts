import { afterEach, describe, expect, it } from "vitest";
import { countExtras, countNotes } from "@/lib/booking-form-summary";
import {
  formatDayShort,
  fromDateString,
  nextAvailableDate,
  toDateString,
} from "@/lib/booking-utils";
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
    const { isBookableDate } = await import("@/lib/booking-utils");
    freezeClock();
    const unavailable = ["2026-11-04", "2026-11-05"];
    const next = nextAvailableDate(unavailable)!;
    expect(isBookableDate(next)).toBe(true);
    expect(unavailable).not.toContain(next);
  });
});

describe("day formatting", () => {
  it("shows a short weekday and date, whatever the machine's timezone", () => {
    expect(formatDayShort("2026-11-05")).toBe("Thu, Nov 5");
    expect(formatDayShort("2027-01-01")).toBe("Fri, Jan 1");
  });

  it("round-trips a date through the calendar's local Date", () => {
    for (const day of ["2026-11-05", "2026-12-31", "2027-03-14"]) {
      expect(toDateString(fromDateString(day))).toBe(day);
    }
  });
});

describe("what the optional buttons count", () => {
  const none = {
    petHairLevel: "none",
    hasBasement: false,
    hasLaundryRoom: false,
    fridge: "none",
    customServiceMinutes: 0,
    cleanOven: false,
    windows: 0,
    blindsWindows: 0,
    bedsheetChanges: 0,
    staircases: 0,
    furnitureCleaning: { oneSeater: 0, twoSeater: 0, threeSeater: 0, chair: 0 },
  } as never;

  it("counts nothing for an untouched form", () => {
    expect(countExtras(none)).toBe(0);
  });

  it("counts each extra once, however many of it were asked for", () => {
    expect(
      countExtras({
        ...(none as object),
        petHairLevel: "heavy",
        hasBasement: true,
        windows: 12,
        furnitureCleaning: {
          oneSeater: 0,
          twoSeater: 3,
          threeSeater: 0,
          chair: 2,
        },
      } as never)
    ).toBe(5);
  });

  it.each(["emptied", "full"])(
    "counts the fridge once when it is %s",
    (fridge) => {
      expect(countExtras({ ...(none as object), fridge } as never)).toBe(1);
    }
  );

  it("counts a custom service once, when it has a time", () => {
    expect(
      countExtras({ ...(none as object), customServiceMinutes: 90 } as never)
    ).toBe(1);
  });

  it("counts only the notes fields that have text", () => {
    expect(
      countNotes({
        parking: "  ",
        accessDetails: "Door code",
        additionalNotes: "Two cats",
      })
    ).toBe(2);
  });
});
