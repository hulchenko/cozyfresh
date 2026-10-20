import { describe, expect, it } from "vitest";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import { CITIES, makeDetails, type Overrides } from "../helpers/fixtures";

// Expected values are hand-computed from the pricing rules, not from the code:
// $90/h for two cleaners, 2 h minimum, time rounded up to 15 min, GST 5%
// rounded half-up once on the subtotal, all money in integer cents.
type Price = Record<string, number>;

const price = (overrides: Overrides = {}): Price =>
  calculateBookingPrice(makeDetails(overrides)) as unknown as Price;

const DEEP = { serviceType: "deep-clean", squareFootage: 1200 };

describe("pricing: golden examples", () => {
  it("PR-01 regular small home, 2 bed 1 bath 1 kitchen, hits the 2 h minimum", () => {
    const p = price();
    expect(p.totalMinutes).toBe(195);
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
    expect(p.totalMinutes).toBe(390);
    expect(p.billableHours).toBe(3.25);
    expect(p.travelFeeCents).toBe(5000);
    expect(p.subtotalCents).toBe(46250); // 29250 labour + 12000 fixed + 5000 travel
    expect(p.gstCents).toBe(2313); // 2312.5 rounds half-up
    expect(p.totalCents).toBe(48563);
  });
});

describe("pricing: room time by service and home size", () => {
  const big = { bedrooms: 6, bathrooms: 4 };

  it("PR-03 regular: 1199 sqft uses 45 min/room, 1200 uses 55", () => {
    const small = price({ ...big, squareFootage: 1199 });
    const large = price({ ...big, squareFootage: 1200 });
    expect(small.totalMinutes).toBe(510);
    expect(small.subtotalCents).toBe(38250); // 4.25 h
    expect(large.totalMinutes).toBe(610);
    expect(large.subtotalCents).toBe(47250); // 5.083 h rounds up to 5.25 h
  });

  it.each(["deep-clean", "move-in-out"])(
    "PR-04 %s ignores square footage: 60 min/room, 90 min kitchen",
    (serviceType) => {
      for (const squareFootage of [1199, 1200]) {
        const p = price({
          serviceType,
          squareFootage,
          bedrooms: 3,
          bathrooms: 2,
        });
        expect(p.totalMinutes).toBe(390);
        expect(p.subtotalCents).toBe(29250);
      }
    }
  );

  it("PR-05 airbnb is priced like a regular clean", () => {
    const airbnb = price({
      ...big,
      serviceType: "airbnb",
      squareFootage: 1200,
    });
    const regular = price({ ...big, squareFootage: 1200 });
    expect(airbnb.totalMinutes).toBe(610);
    expect(airbnb.subtotalCents).toBe(regular.subtotalCents);
  });
});

describe("pricing: time rounding", () => {
  // Base home is 195 min; each window adds 15 min.
  it.each([
    [0, 2, 18000], // 1.625 h, under the minimum
    [3, 2, 18000], // exactly 2.0 h
    [4, 2.25, 20250], // 2.125 h rounds up
    [5, 2.25, 20250], // exactly 2.25 h
    [6, 2.5, 22500], // 2.375 h rounds up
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
    ["basement (a regular room)", { hasBasement: true }, 45],
    ["2 staircases", { staircases: 2 }, 30],
    ["fridge", { cleanFridge: true }, 60],
    ["oven", { cleanOven: true }, 120],
    ["2 windows", { windows: 2 }, 30],
    ["blinds on 4 windows", { blindsWindows: 4 }, 20],
    ["3 bedsheet changes", { bedsheetChanges: 3 }, 30],
  ])("PR-08 %s", (_label, overrides, minutes) => {
    expect(price(overrides).totalMinutes - base).toBe(minutes);
  });

  it("PR-08 basement uses the deep-clean room time for deep cleans", () => {
    const deep = price({ ...DEEP, hasBasement: false }).totalMinutes;
    expect(price({ ...DEEP, hasBasement: true }).totalMinutes - deep).toBe(60);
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
    expect(p.totalMinutes).toBe(195);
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
    const p = price({ windows: 4 }); // subtotal 20250 -> GST 1012.5
    expect(p.gstCents).toBe(1013);
    expect(p.totalCents).toBe(21263);
  });

  it("PR-12 an exact cent is not rounded", () => {
    const p = price({ windows: 6 }); // subtotal 22500 -> GST 1125
    expect(p.gstCents).toBe(1125);
  });

  it("PR-13 maximum everything stays finite and integer", () => {
    const p = price({
      ...DEEP,
      bedrooms: 20,
      bathrooms: 20,
      kitchens: 10,
      windows: 50,
      blindsWindows: 50,
      staircases: 10,
      bedsheetChanges: 20,
      hasBasement: true,
      hasLaundryRoom: true,
      cleanFridge: true,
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
