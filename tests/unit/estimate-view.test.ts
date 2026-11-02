import { describe, expect, it } from "vitest";
import { buildEstimateView, formatDuration } from "@/lib/estimate-view";
import { formatCents, formatCurrency } from "@/lib/pricing-calculator";
import { BIG, CITIES, makeDetails, type Overrides } from "../helpers/fixtures";

const view = (overrides: Overrides = {}) =>
  buildEstimateView(makeDetails(overrides));

describe("formatDuration", () => {
  it.each([
    [45, "45 min"],
    [60, "1 h"],
    [120, "2 h"],
    [405, "6 h 45 min"],
    [395, "6 h 35 min"],
    [790, "13 h 10 min"],
    [0, "0 min"],
  ])("%i minutes is %s", (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });
});

describe("money formatting", () => {
  it("groups thousands", () => {
    expect(formatCurrency(1427.5)).toBe("$1,427.50");
    expect(formatCurrency(180)).toBe("$180.00");
    expect(formatCurrency(1234567.8)).toBe("$1,234,567.80");
  });

  it("formats cents the same way", () => {
    expect(formatCents(142750)).toBe("$1,427.50");
    expect(formatCents(46250)).toBe("$462.50");
    expect(formatCents(5)).toBe("$0.05");
    expect(formatCents(0)).toBe("$0.00");
  });
});

describe("the big example", () => {
  const v = view(BIG);

  it("keeps the totals in cents", () => {
    expect(v.subtotalCents).toBe(163000);
    expect(v.gstCents).toBe(8150);
    expect(v.totalCents).toBe(171150);
  });

  it("explains the time without per-item minutes", () => {
    expect(v.time).toEqual({
      cleaners: 2,
      workMinutes: 1080,
      perCleanerMinutes: 540,
      billableMinutes: 540,
      atMinimum: false,
      minimumMinutes: 120,
      hourlyRateCents: 9000,
    });
  });

  it("lists what gets cleaned, in plain words", () => {
    expect(v.rooms).toEqual([
      "1 bedroom",
      "3 bathrooms",
      "Main floor: All areas",
    ]);
    expect(v.extras).toEqual([
      "Laundry room",
      "Basement",
      "7 staircases",
      "Fridge (full)",
      "Oven",
      "Blinds · 6 windows",
      "6 bedsheet changes",
      "4 windows",
    ]);
  });

  it("lists what you pay, grouped", () => {
    expect(v.lines).toEqual([
      {
        key: "cleaning",
        label: "Cleaning",
        detail: "2 cleaners · about 9 h",
        cents: 81000,
      },
      {
        key: "upholstery",
        label: "Upholstery",
        detail: "1 × 1-seater · 2 × 2-seater · 3 × 3-seater · 4 × chairs",
        cents: 75000,
      },
      { key: "pet", label: "Pet hair", detail: "Light", cents: 2000 },
      { key: "travel", label: "Travel fee", detail: "Airdrie", cents: 5000 },
    ]);
  });

  it("the lines add up to the estimate", () => {
    expect(v.lines.reduce((sum, line) => sum + line.cents, 0)).toBe(
      v.subtotalCents
    );
  });
});

describe("what is left out", () => {
  it("a plain clean has one line and no extras", () => {
    const v = view();
    expect(v.rooms).toEqual(["2 bedrooms", "1 bathroom"]);
    expect(v.extras).toEqual([]);
    expect(v.lines.map((l) => l.key)).toEqual(["cleaning"]);
    expect(v.lines[0].cents).toBe(18000);
    expect(v.lines[0].detail).toBe("2 cleaners · about 2 h");
  });

  it("names the main floor areas that were picked, in the table's order", () => {
    expect(view({ mainFloor: ["pantry", "kitchen"] }).rooms).toContain(
      "Main floor: Kitchen, Pantry"
    );
    expect(view({ mainFloor: ["entrance-hallways"] }).rooms).toContain(
      "Main floor: Entrance and hallways"
    );
  });

  it("lists a custom service by name only once it has a time", () => {
    expect(view().extras).not.toContain("Custom service");
    expect(
      view({
        customServiceDescription: "Bag up the garbage",
        customServiceMinutes: 60,
      }).extras
    ).toContain("Custom service");
  });

  it("no travel line in Calgary, no pet line without pets", () => {
    const keys = view({ city: "calgary", petHairLevel: "none" }).lines.map(
      (l) => l.key
    );
    expect(keys).not.toContain("travel");
    expect(keys).not.toContain("pet");
  });

  it("only the upholstery that was chosen is named", () => {
    const [, upholstery] = view({
      furnitureCleaning: {
        oneSeater: 0,
        twoSeater: 1,
        threeSeater: 0,
        chair: 1,
      },
    }).lines;
    expect(upholstery).toMatchObject({
      key: "upholstery",
      detail: "1 × 2-seater · 1 × chair",
      cents: 11000,
    });
  });
});

describe("singular and plural", () => {
  it("says one of a thing in the singular", () => {
    const v = view({
      staircases: 1,
      bedsheetChanges: 1,
      windows: 1,
      blindsWindows: 1,
    });
    expect(v.extras).toEqual([
      "1 staircase",
      "Blinds · 1 window",
      "1 bedsheet change",
      "1 window",
    ]);
  });
});

describe("the two-hour minimum", () => {
  it("is flagged when the work is shorter", () => {
    const v = view();
    expect(v.time.atMinimum).toBe(true);
    expect(v.time.workMinutes).toBe(180);
    expect(v.time.billableMinutes).toBe(120);
  });

  it("is not flagged when the work fills the time", () => {
    expect(view({ windows: 6 }).time.atMinimum).toBe(false);
  });
});

describe("across many journeys", () => {
  const journeys: Overrides[] = [
    {},
    BIG,
    {
      serviceType: "deep-clean",
      squareFootage: 1200,
      bedrooms: 4,
      bathrooms: 3,
    },
    { serviceType: "deep-clean", staircases: 3, cleanOven: true },
    { petHairLevel: "heavy" },
    ...CITIES.map((city) => ({ city })),
    {
      furnitureCleaning: {
        oneSeater: 10,
        twoSeater: 10,
        threeSeater: 10,
        chair: 20,
      },
    },
  ];

  it.each(journeys.map((j, i) => [i, j] as const))(
    "journey %i: lines add up and nothing mentions minutes",
    (_i, journey) => {
      const v = view(journey);
      expect(v.lines.reduce((sum, line) => sum + line.cents, 0)).toBe(
        v.subtotalCents
      );
      const words = [...v.rooms, ...v.extras, ...v.lines.map((l) => l.label)];
      for (const word of words) expect(word).not.toMatch(/\bmin\b/i);
      for (const line of v.lines.filter((l) => l.key !== "cleaning")) {
        expect(line.detail ?? "").not.toMatch(/\bmin\b/i);
      }
    }
  );
});
