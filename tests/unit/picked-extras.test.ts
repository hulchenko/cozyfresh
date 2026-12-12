import { describe, expect, it } from "vitest";
import {
  extrasOfBooking,
  pickedExtras,
  type ExtrasInput,
} from "@/lib/picked-extras";
import type { Booking } from "@/types/database";

const NONE: ExtrasInput = {
  petHairLevel: "none",
  fridge: "none",
  hasBasement: false,
  hasLaundryRoom: false,
  windows: 0,
  staircases: 0,
  blindsWindows: 0,
  bedsheetChanges: 0,
  cleanOven: false,
  customServiceMinutes: 0,
};

const ALL: ExtrasInput = {
  petHairLevel: "heavy",
  fridge: "full",
  hasBasement: true,
  hasLaundryRoom: true,
  windows: 3,
  staircases: 2,
  blindsWindows: 4,
  bedsheetChanges: 1,
  cleanOven: true,
  customServiceMinutes: 45,
};

describe("pickedExtras", () => {
  it.each(["summary", "estimate", "count"] as const)(
    "returns nothing when no Extra is picked (%s)",
    (view) => {
      expect(pickedExtras(NONE, view)).toEqual([]);
    }
  );

  it("lists every Extra in the summary's order, without the custom service", () => {
    expect(pickedExtras(ALL, "summary")).toEqual([
      "Heavy pet hair",
      "Basement",
      "Laundry room",
      "3 windows",
      "2 staircases",
      "Blinds on 4 windows",
      "1 bedsheet change",
      "Fridge (full)",
      "Oven",
    ]);
  });

  it("lists every Extra in the estimate's order, with the custom service", () => {
    expect(pickedExtras(ALL, "estimate")).toEqual([
      "Laundry room",
      "Basement",
      "2 staircases",
      "Fridge (full)",
      "Oven",
      "Custom service",
      "Blinds · 4 windows",
      "1 bedsheet change",
      "3 windows",
    ]);
  });

  it("counts every picked Extra, including the custom service", () => {
    expect(pickedExtras(ALL, "count")).toHaveLength(10);
    expect(pickedExtras({ ...NONE, customServiceMinutes: 1 }, "count")).toEqual(
      ["Custom service"]
    );
  });

  it("leaves the custom service out of the summary", () => {
    expect(
      pickedExtras({ ...NONE, customServiceMinutes: 90 }, "summary")
    ).toEqual([]);
  });

  it("uses the singular for a count of one and the plural above it", () => {
    expect(pickedExtras({ ...NONE, windows: 1 }, "summary")).toEqual([
      "1 window",
    ]);
    expect(pickedExtras({ ...NONE, windows: 2 }, "summary")).toEqual([
      "2 windows",
    ]);
  });

  it("capitalises the pet hair level", () => {
    expect(pickedExtras({ ...NONE, petHairLevel: "light" }, "summary")).toEqual(
      ["Light pet hair"]
    );
  });

  it("labels an emptied fridge differently from a full one", () => {
    expect(pickedExtras({ ...NONE, fridge: "emptied" }, "summary")).toEqual([
      "Fridge (emptied out)",
    ]);
  });

  it("ignores an unknown fridge value", () => {
    expect(pickedExtras({ ...NONE, fridge: "weird" }, "summary")).toEqual([]);
  });

  it("treats a count of zero as not picked", () => {
    expect(
      pickedExtras({ ...NONE, windows: 0, blindsWindows: 0 }, "estimate")
    ).toEqual([]);
  });
});

describe("extrasOfBooking", () => {
  it("maps database columns to the Extras the labels read", () => {
    const booking = {
      pet_hair_level: "medium",
      has_basement: true,
      has_laundry_room: false,
      windows: 5,
      staircases: 1,
      blinds_windows: 2,
      bedsheet_changes: 3,
      fridge: "emptied",
      clean_oven: true,
      custom_service_minutes: 30,
    } as Booking;

    expect(extrasOfBooking(booking)).toEqual({
      petHairLevel: "medium",
      hasBasement: true,
      hasLaundryRoom: false,
      windows: 5,
      staircases: 1,
      blindsWindows: 2,
      bedsheetChanges: 3,
      fridge: "emptied",
      cleanOven: true,
      customServiceMinutes: 30,
    });
  });
});
