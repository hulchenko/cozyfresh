import { describe, expect, it } from "vitest";
import { PRICING_CONFIG } from "@/lib/pricing-config";
import { describeBooking, estimateChips } from "@/lib/booking-presentation";
import { BIG, makeBookingRow, makeDetails } from "../helpers/fixtures";

const WHOLE = [
  "kitchen",
  "living-room",
  "dining-room",
  "pantry",
  "entrance-hallways",
];

const describe_ = (overrides = {}) =>
  describeBooking(makeBookingRow(overrides));

// Everything filled in: the example from the design review.
const FULL = makeBookingRow({
  booking_date: "2026-11-06",
  customer_address: "1418 Elm Street SW, Unit 12",
  service_type: "deep-clean",
  square_footage: 1200,
  bedrooms: 3,
  bathrooms: 2,
  main_floor: ["kitchen", "living-room", "pantry", "entrance-hallways"],
  pet_hair_level: "heavy",
  has_basement: true,
  has_laundry_room: true,
  windows: 6,
  staircases: 2,
  blinds_windows: 4,
  bedsheet_changes: 3,
  fridge: "full",
  clean_oven: true,
  furniture_cleaning: { oneSeater: 1, twoSeater: 1, threeSeater: 1, chair: 4 },
  custom_service_description: "Bag up the garbage and take it to the bins",
  custom_service_minutes: 90,
  frequency: "biweekly",
  parking_instructions: "Visitor stall P12",
  access_details: "Buzzer code 4417",
  additional_notes:
    "Would like regular visits: every 2 weeks. Two cats at home.",
  estimated_subtotal_cents: 183250,
  travel_fee_cents: 5000,
  gst_cents: 9163,
  estimated_total_cents: 192413,
  billable_hours: 15.25,
  city: "airdrie",
});

describe("the visit", () => {
  it("gives the date, the start time, the address and the repeat text", () => {
    expect(describeBooking(FULL).visit).toEqual({
      date: "2026-11-06",
      startTime: "9:00 AM",
      address: "1418 Elm Street SW, Unit 12",
      repeat: "Every 2 weeks",
    });
  });

  it.each([
    ["weekly", "Weekly"],
    ["biweekly", "Every 2 weeks"],
    ["monthly", "Monthly"],
  ])("%s reads %s", (frequency, text) => {
    expect(describe_({ frequency }).visit.repeat).toBe(text);
  });

  it("lays the visit out as rows, the repeat row emphasised", () => {
    expect(describeBooking(FULL).groups.visit).toEqual({
      title: "Visit",
      rows: [
        { label: "Date", lines: ["Friday, November 6, 2026"], emphasis: true },
        { label: "Start time", lines: ["9:00 AM"], emphasis: true },
        { label: "Address", lines: ["1418 Elm Street SW, Unit 12"] },
        { label: "Repeat", lines: ["Every 2 weeks"], emphasis: true },
      ],
    });
  });

  it("has no repeat text for a single visit, and the row says 'Just this once' without emphasis", () => {
    expect(describe_().visit.repeat).toBeNull();
    expect(describe_().groups.visit.rows.at(-1)).toEqual({
      label: "Repeat",
      lines: ["Just this once"],
    });
  });

  it("can leave the repeat row out", () => {
    expect(
      describeBooking(FULL).groups.visitWithoutRepeat.rows.map(
        (row) => row.label
      )
    ).toEqual(["Date", "Start time", "Address"]);
  });
});

describe("the cleaning, with every value filled in", () => {
  const { cleaning, groups } = describeBooking(FULL);

  it("gives each part of the cleaning as typed values", () => {
    expect(cleaning).toEqual({
      service: "Deep cleaning, 1,200 sq ft or more",
      rooms: ["3 bedrooms", "2 bathrooms"],
      mainFloor: "Kitchen, Living room, Pantry, Entrance and hallways",
      extras: [
        "Heavy pet hair",
        "Basement",
        "Laundry room",
        "6 windows",
        "2 staircases",
        "Blinds on 4 windows",
        "3 bedsheet changes",
        "Fridge (full)",
        "Oven",
      ],
      upholstery: [
        "1 × 1-seater",
        "1 × 2-seater",
        "1 × 3-seater",
        "4 × chairs",
      ],
      custom: "Bag up the garbage and take it to the bins (1 h 30 min)",
    });
  });

  it("lays the rows out in a fixed order, each value on one line", () => {
    expect(groups.cleaning).toEqual({
      title: "Cleaning",
      rows: [
        {
          label: "Service",
          lines: ["Deep cleaning, 1,200 sq ft or more"],
        },
        { label: "Rooms", lines: ["3 bedrooms, 2 bathrooms"] },
        {
          label: "Main floor",
          lines: ["Kitchen, Living room, Pantry, Entrance and hallways"],
        },
        {
          label: "Extras",
          lines: [
            "Heavy pet hair, Basement, Laundry room, 6 windows, 2 staircases, Blinds on 4 windows, 3 bedsheet changes, Fridge (full), Oven",
          ],
        },
        {
          label: "Upholstery",
          lines: ["1 × 1-seater, 1 × 2-seater, 1 × 3-seater, 4 × chairs"],
        },
        {
          label: "Custom",
          lines: ["Bag up the garbage and take it to the bins (1 h 30 min)"],
        },
      ],
    });
  });
});

describe("only what was chosen is listed", () => {
  it("a plain booking has a service and its rooms, nothing else", () => {
    const { cleaning, groups } = describe_();
    expect(cleaning).toEqual({
      service: "Regular cleaning, Under 1,200 sq ft",
      rooms: ["2 bedrooms", "1 bathroom"],
      mainFloor: null,
      extras: [],
      upholstery: [],
      custom: null,
    });
    expect(groups.cleaning.rows.map((row) => row.label)).toEqual([
      "Service",
      "Rooms",
    ]);
  });

  it("says 'All areas' for the whole main floor", () => {
    expect(describe_({ main_floor: WHOLE }).cleaning.mainFloor).toBe(
      "All areas"
    );
  });
});

describe("the instructions", () => {
  it("gives parking and access as two lines, then the notes without the visit line", () => {
    expect(describeBooking(FULL).instructions).toEqual({
      arrival: ["Parking: Visitor stall P12", "Access: Buzzer code 4417"],
      notes: "Two cats at home.",
    });
    expect(describeBooking(FULL).groups.instructions).toEqual({
      title: "Instructions",
      rows: [
        {
          label: "Arrival",
          lines: ["Parking: Visitor stall P12", "Access: Buzzer code 4417"],
        },
        { label: "Notes", lines: ["Two cats at home."] },
      ],
    });
  });

  it("has nothing when nothing was written", () => {
    const { instructions, groups } = describe_();
    expect(instructions).toEqual({ arrival: [], notes: null });
    expect(groups.instructions.rows).toEqual([]);
  });

  it("never shows the stored visit line as a note", () => {
    expect(
      describe_({
        frequency: "monthly",
        additional_notes: "Would like regular visits: monthly.",
      }).instructions.notes
    ).toBeNull();
  });
});

describe("the price", () => {
  it("gives the time and the amounts, the total last", () => {
    const { price } = describeBooking(FULL);
    expect(price).toMatchObject({
      time: "About 15 h 15 min",
    });
    expect(price.lines).toEqual([
      { label: "Before GST", value: "$1,832.50" },
      { label: "Travel fee", value: "$50.00" },
      { label: "GST (5%)", value: "$91.63" },
      { label: "Total", value: "$1,924.13", total: true },
    ]);
  });

  it("leaves out the travel fee when there is none, and never says 'included'", () => {
    const { price } = describe_({ travel_fee_cents: 0, city: "calgary" });
    expect(price.lines.map((line) => line.label)).toEqual([
      "Before GST",
      "GST (5%)",
      "Total",
    ]);
    expect(JSON.stringify(describeBooking(FULL))).not.toMatch(/included/i);
  });

  it("builds the GST label from the configured rate", () => {
    const tax: { gst: number } = PRICING_CONFIG.tax;
    tax.gst = 0.07;
    try {
      expect(describe_().price.lines.map((line) => line.label)).toContain(
        "GST (7%)"
      );
    } finally {
      tax.gst = 0.05;
    }
  });
});

describe("the estimate card's chips", () => {
  const chips = (overrides = {}) => estimateChips(makeDetails(overrides));

  it("names rooms and extras in the estimate's order, without pet hair", () => {
    expect(
      chips({
        bedrooms: 3,
        bathrooms: 2,
        mainFloor: ["pantry", "kitchen"],
        petHairLevel: "heavy",
        blindsWindows: 4,
        windows: 6,
        cleanOven: true,
        customServiceMinutes: 30,
      })
    ).toEqual({
      rooms: ["3 bedrooms", "2 bathrooms", "Main floor: Kitchen, Pantry"],
      extras: ["Oven", "Custom service", "Blinds · 4 windows", "6 windows"],
    });
  });

  it("lists everything on a big home, in plain words", () => {
    const { rooms, extras } = chips(BIG);
    expect(rooms).toEqual([
      "1 bedroom",
      "3 bathrooms",
      "Main floor: All areas",
    ]);
    expect(extras).toEqual([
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

  it("leaves out what was not asked for, and says one in the singular", () => {
    expect(chips()).toEqual({
      rooms: ["2 bedrooms", "1 bathroom"],
      extras: [],
    });
    expect(
      chips({ staircases: 1, bedsheetChanges: 1, windows: 1, blindsWindows: 1 })
        .extras
    ).toEqual([
      "1 staircase",
      "Blinds · 1 window",
      "1 bedsheet change",
      "1 window",
    ]);
  });

  it("agrees with the booking's own cleaning list", () => {
    const { cleaning } = describe_({
      main_floor: ["kitchen", "pantry"],
      has_basement: true,
      clean_oven: true,
    });
    const { rooms, extras } = chips({
      mainFloor: ["kitchen", "pantry"],
      hasBasement: true,
      cleanOven: true,
    });
    expect(rooms).toEqual([
      ...cleaning.rooms,
      `Main floor: ${cleaning.mainFloor}`,
    ]);
    expect(extras.sort()).toEqual(cleaning.extras.sort());
  });
});
