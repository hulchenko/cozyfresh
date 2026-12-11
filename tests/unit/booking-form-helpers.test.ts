import { describe, expect, it } from "vitest";
import { countExtras, countNotes } from "@/lib/booking-form-summary";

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
