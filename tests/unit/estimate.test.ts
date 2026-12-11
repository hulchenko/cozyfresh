import { describe, expect, it } from "vitest";
import {
  estimate,
  formatCents,
  formatDuration,
  storedEstimate,
} from "@/lib/estimate";
import { BIG, CITIES, makeDetails, type Overrides } from "../helpers/fixtures";

const view = (overrides: Overrides = {}) => estimate(makeDetails(overrides));

describe("formatDuration", () => {
  it.each([
    [45, "45 min"],
    [60, "1 h"],
    [120, "2 h"],
    [405, "6 h 45 min"],
    [395, "6 h 35 min"],
    [790, "13 h 10 min"],
    [0, "0 min"],
  ])("short: %i minutes is %s", (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
    expect(formatDuration(minutes, "short")).toBe(expected);
  });

  it.each([
    [195, "3h 15m"],
    [120, "2h"],
    [45, "45m"],
    [0, "0m"],
  ])("compact: %i minutes is %s", (minutes, expected) => {
    expect(formatDuration(minutes, "compact")).toBe(expected);
  });

  it.each([
    [195, "3 hours 15 minutes"],
    [60, "1 hour"],
    [61, "1 hour 1 minute"],
    [120, "2 hours"],
    [45, "45 minutes"],
    [0, "0 minutes"],
  ])("long: %i minutes is %s", (minutes, expected) => {
    expect(formatDuration(minutes, "long")).toBe(expected);
  });
});

describe("formatCents", () => {
  it("groups thousands and always shows cents", () => {
    expect(formatCents(142750)).toBe("$1,427.50");
    expect(formatCents(46250)).toBe("$462.50");
    expect(formatCents(123456780)).toBe("$1,234,567.80");
    expect(formatCents(18000)).toBe("$180.00");
    expect(formatCents(5)).toBe("$0.05");
    expect(formatCents(0)).toBe("$0.00");
  });
});

describe("storedEstimate", () => {
  it("reads the saved amounts and never reprices", () => {
    expect(
      storedEstimate({
        estimated_subtotal_cents: 1,
        travel_fee_cents: 2,
        gst_cents: 3,
        estimated_total_cents: 4,
      })
    ).toEqual({
      subtotalCents: 1,
      travelFeeCents: 2,
      gstCents: 3,
      totalCents: 4,
    });
  });
});

describe("the Extras dialog price rows", () => {
  it("come from the rates", () => {
    expect(estimate(makeDetails()).upholsteryPrices).toEqual([
      { key: "oneSeater", label: "1-Seater · $60", cents: 6000 },
      { key: "twoSeater", label: "2-Seater · $100", cents: 10000 },
      { key: "threeSeater", label: "3-Seater · $150", cents: 15000 },
      { key: "chair", label: "Chair · $10", cents: 1000 },
    ]);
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

// Expected values are hand-computed from the pricing rules, not from the code:
// $90/h for two cleaners, 2 h minimum, time rounded up to 15 min, GST 5%
// rounded half-up once on the subtotal, all money in integer cents.
// Work minutes add up both cleaners' time; billed time is half of that.

type Price = Record<string, number>;

const price = (overrides: Overrides = {}): Price => {
  const e = view(overrides);
  return { ...e, totalMinutes: e.time.workMinutes } as unknown as Price;
};

const DEEP = { serviceType: "deep-clean", squareFootage: 1200 };

describe("pricing: golden examples", () => {
  it("PR-01 regular small home, 2 bed 1 bath, hits the 2 h minimum", () => {
    const p = price();
    expect(p.totalMinutes).toBe(180);
    expect(p.billableHours).toBe(2);
    expect(p.subtotalCents).toBe(18000);
    expect(p.travelFeeCents).toBe(0);
    expect(p.gstCents).toBe(900);
    expect(p.totalCents).toBe(18900);
  });

  it("PR-02 deep clean with sofa, light pet hair, in Airdrie; travel fee is taxed", () => {
    const p = price({
      ...DEEP,
      bedrooms: 3,
      bathrooms: 2,
      furnitureCleaning: {
        oneSeater: 0,
        twoSeater: 1,
        threeSeater: 0,
        chair: 0,
      },
      petHairLevel: "light",
      city: "airdrie",
    });
    expect(p.totalMinutes).toBe(540); // 3 x 90 + 2 x 135
    expect(p.billableHours).toBe(4.5);
    expect(p.travelFeeCents).toBe(5000);
    expect(p.subtotalCents).toBe(57500); // 40500 labour + 12000 fixed + 5000 travel
    expect(p.gstCents).toBe(2875);
    expect(p.totalCents).toBe(60375);
  });
});

const WHOLE_FLOOR = [
  "kitchen",
  "living-room",
  "dining-room",
  "pantry",
  "entrance-hallways",
];

// The published price table, in work minutes. One column per service and size.
const COLUMNS = [
  ["regular, up to 1,200 sq ft", "regular", 1199],
  ["regular, 1,200 sq ft or more", "regular", 1200],
  ["deep, up to 1,200 sq ft", "deep-clean", 1199],
  ["deep, 1,200 sq ft or more", "deep-clean", 1200],
] as const;

const TABLE: [string, Overrides, [number, number, number, number]][] = [
  ["a bedroom", { bedrooms: 1 }, [60, 60, 90, 90]],
  ["a bathroom", { bathrooms: 1 }, [60, 90, 90, 135]],
  ["the basement", { hasBasement: true }, [60, 90, 90, 135]],
  ["the kitchen", { mainFloor: ["kitchen"] }, [120, 180, 180, 270]],
  ["the living room", { mainFloor: ["living-room"] }, [30, 45, 45, 70]],
  ["the dining room", { mainFloor: ["dining-room"] }, [20, 25, 30, 40]],
  ["the pantry", { mainFloor: ["pantry"] }, [25, 30, 35, 40]],
  [
    "the entrance and hallways",
    { mainFloor: ["entrance-hallways"] },
    [15, 20, 25, 30],
  ],
  ["the whole main floor", { mainFloor: WHOLE_FLOOR }, [210, 300, 315, 450]],
  ["the laundry room", { hasLaundryRoom: true }, [15, 15, 15, 15]],
  ["a staircase", { staircases: 1 }, [15, 15, 15, 15]],
  ["a fridge, emptied out", { fridge: "emptied" }, [90, 90, 90, 90]],
  ["a fridge, full", { fridge: "full" }, [120, 120, 120, 120]],
  ["the oven", { cleanOven: true }, [120, 120, 120, 120]],
  ["an interior window", { windows: 1 }, [15, 15, 30, 30]],
  ["blinds on one window", { blindsWindows: 1 }, [5, 5, 30, 30]],
  ["a bedsheet change", { bedsheetChanges: 1 }, [20, 20, 20, 20]],
  ["a custom service of 1 h", { customServiceMinutes: 60 }, [60, 60, 60, 60]],
];

describe("pricing: the price table", () => {
  const empty = { bedrooms: 0, bathrooms: 0, mainFloor: [] };

  describe.each(COLUMNS)("PR-03 %s", (_name, serviceType, squareFootage) => {
    const column = COLUMNS.findIndex(
      ([, service, size]) => service === serviceType && size === squareFootage
    );
    it.each(TABLE)(
      "%s takes the table's minutes",
      (_item, overrides, times) => {
        const p = price({ ...empty, serviceType, squareFootage, ...overrides });
        expect(p.totalMinutes).toBe(times[column]);
      }
    );
  });

  it("PR-03 the home size splits at 1,200 sq ft: 1,199 is small, 1,200 is large", () => {
    const rooms = { bedrooms: 6, bathrooms: 4, mainFloor: [] };
    const small = price({ ...rooms, squareFootage: 1199 });
    const large = price({ ...rooms, squareFootage: 1200 });
    expect(small.totalMinutes).toBe(600); // 10 x 60
    expect(small.subtotalCents).toBe(45000); // 5 h
    expect(large.totalMinutes).toBe(720); // 6 x 60 + 4 x 90
    expect(large.subtotalCents).toBe(54000); // 6 h
  });

  it("PR-04 a deep clean takes longer than a regular one in the same home", () => {
    const home = { bedrooms: 3, bathrooms: 2, mainFloor: WHOLE_FLOOR };
    for (const [squareFootage, regular, deep] of [
      [1199, 510, 765], // 180 + 120 + 210, then 270 + 180 + 315
      [1200, 660, 990], // 180 + 180 + 300, then 270 + 270 + 450
    ]) {
      expect(price({ ...home, squareFootage }).totalMinutes).toBe(regular);
      expect(
        price({ ...home, squareFootage, serviceType: "deep-clean" })
          .totalMinutes
      ).toBe(deep);
    }
  });

  it("PR-04 the main floor areas ticked one by one cost what the whole floor costs", () => {
    for (const [, serviceType, squareFootage] of COLUMNS) {
      const sum = WHOLE_FLOOR.map(
        (area) =>
          price({ ...empty, serviceType, squareFootage, mainFloor: [area] })
            .totalMinutes
      ).reduce((a, b) => a + b, 0);
      expect(
        price({ ...empty, serviceType, squareFootage, mainFloor: WHOLE_FLOOR })
          .totalMinutes
      ).toBe(sum);
    }
  });
});

describe("pricing: time rounding", () => {
  // Base home is 180 min; each window adds 15 min.
  it.each([
    [0, 2, 18000], // 1.5 h, under the minimum
    [4, 2, 18000], // exactly 2.0 h
    [5, 2.25, 20250], // 2.125 h rounds up
    [6, 2.25, 20250], // exactly 2.25 h
    [7, 2.5, 22500], // 2.375 h rounds up
  ])("PR-06 %i windows bill %f h", (windows, hours, subtotalCents) => {
    const p = price({ windows });
    expect(p.billableHours).toBe(hours);
    expect(p.subtotalCents).toBe(subtotalCents);
  });

  it("PR-07 anything under 2 h still bills 2 h", () => {
    expect(price({ bedrooms: 1, bathrooms: 1 }).billableHours).toBe(2);
    expect(price({ bedrooms: 1, bathrooms: 1 }).subtotalCents).toBe(18000);
  });
});

describe("pricing: extras add the expected minutes", () => {
  const base = price().totalMinutes;

  it.each([
    ["laundry room", { hasLaundryRoom: true }, 15],
    ["basement", { hasBasement: true }, 60],
    ["2 staircases", { staircases: 2 }, 30],
    ["fridge, emptied out", { fridge: "emptied" }, 90],
    ["fridge, full", { fridge: "full" }, 120],
    ["oven", { cleanOven: true }, 120],
    ["2 windows", { windows: 2 }, 30],
    ["blinds on 4 windows", { blindsWindows: 4 }, 20],
    ["3 bedsheet changes", { bedsheetChanges: 3 }, 60],
    ["a custom service of 2 h", { customServiceMinutes: 120 }, 120],
  ])("PR-08 %s", (_label, overrides, minutes) => {
    expect(price(overrides).totalMinutes - base).toBe(minutes);
  });

  it("PR-08 windows and blinds take longer in a deep clean", () => {
    const deep = price({ serviceType: "deep-clean" }).totalMinutes;
    const withBoth = price({
      serviceType: "deep-clean",
      windows: 2,
      blindsWindows: 4,
    }).totalMinutes;
    expect(withBoth - deep).toBe(2 * 30 + 4 * 30);
  });
});

describe("pricing: fixed fees", () => {
  it("PR-09 furniture at maximum counts is a flat fee with no extra time", () => {
    const p = price({
      furnitureCleaning: {
        oneSeater: 10,
        twoSeater: 10,
        threeSeater: 10,
        chair: 20,
      },
    });
    expect(p.totalMinutes).toBe(180);
    expect(p.subtotalCents).toBe(18000 + 330000); // 600 + 1000 + 1500 + 200 dollars
    expect(p.gstCents).toBe(17400);
    expect(p.totalCents).toBe(365400);
  });

  it.each([
    ["none", 0],
    ["light", 2000],
    ["moderate", 4000],
    ["heavy", 6000],
  ])("PR-10 pet hair %s", (petHairLevel, cents) => {
    expect(price({ petHairLevel }).subtotalCents).toBe(18000 + cents);
  });
});

describe("pricing: city and travel fee", () => {
  it.each(CITIES)("PR-11 %s", (city) => {
    const fee = city === "calgary" ? 0 : 5000;
    const p = price({ city });
    expect(p.travelFeeCents).toBe(fee);
    expect(p.subtotalCents).toBe(18000 + fee);
    expect(p.gstCents).toBe(Math.round((18000 + fee) * 0.05));
    expect(p.totalCents).toBe(p.subtotalCents + p.gstCents);
  });

  it("PR-11 client-sent travel flags never change the fee", () => {
    const tampered = price({
      city: "airdrie",
      requiresTravelFee: false,
      isWithinCalgary: true,
    });
    expect(tampered.travelFeeCents).toBe(5000);
    const inflated = price({
      city: "calgary",
      requiresTravelFee: true,
      isWithinCalgary: false,
    });
    expect(inflated.travelFeeCents).toBe(0);
  });
});

describe("pricing: GST rounding and invariants", () => {
  it("PR-12 a half cent rounds up", () => {
    const p = price({ windows: 5 }); // subtotal 20250 -> GST 1012.5
    expect(p.gstCents).toBe(1013);
    expect(p.totalCents).toBe(21263);
  });

  it("PR-12 an exact cent is not rounded", () => {
    const p = price({ windows: 7 }); // subtotal 22500 -> GST 1125
    expect(p.gstCents).toBe(1125);
  });

  it("PR-13 maximum everything stays finite and integer", () => {
    const p = price({
      ...DEEP,
      bedrooms: 20,
      bathrooms: 20,
      mainFloor: WHOLE_FLOOR,
      windows: 50,
      blindsWindows: 50,
      staircases: 10,
      bedsheetChanges: 20,
      hasBasement: true,
      hasLaundryRoom: true,
      fridge: "full",
      cleanOven: true,
      petHairLevel: "heavy",
      city: "strathmore",
      furnitureCleaning: {
        oneSeater: 10,
        twoSeater: 10,
        threeSeater: 10,
        chair: 20,
      },
    });
    for (const key of [
      "subtotalCents",
      "gstCents",
      "travelFeeCents",
      "totalCents",
    ]) {
      expect(Number.isInteger(p[key]), key).toBe(true);
      expect(Number.isFinite(p[key]), key).toBe(true);
    }
    expect(p.totalCents).toBe(p.subtotalCents + p.gstCents);
    expect(p.billableHours * 100 * 90).toBeLessThan(p.subtotalCents);
  });

  it("PR-15 the same input gives the same output", () => {
    expect(price({ city: "okotoks", windows: 3 })).toEqual(
      price({ city: "okotoks", windows: 3 })
    );
  });
});
