import { describe, expect, it } from "vitest";
import { summarizeBooking } from "@/lib/booking-summary";
import { buildEstimateView } from "@/lib/estimate-view";
import { countExtras } from "@/lib/booking-form-summary";
import { makeBookingRow, makeDetails } from "../helpers/fixtures";

const WHOLE = [
  "kitchen",
  "living-room",
  "dining-room",
  "pantry",
  "entrance-hallways",
];

const rows = (group: { rows: { label: string; lines: string[] }[] }) =>
  Object.fromEntries(group.rows.map((row) => [row.label, row.lines]));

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

describe("BS-01 the visit", () => {
  it("lists the date, the start time, the address and the repeat choice", () => {
    expect(summarizeBooking(FULL).visit).toEqual({
      title: "Visit",
      rows: [
        { label: "Date", lines: ["Friday, November 6, 2026"], emphasis: true },
        { label: "Start time", lines: ["9:00 AM"], emphasis: true },
        { label: "Address", lines: ["1418 Elm Street SW, Unit 12"] },
        { label: "Repeat", lines: ["Every 2 weeks"], emphasis: true },
      ],
    });
  });

  it.each([
    [9, "9:00 AM"],
    [10, "10:00 AM"],
    [11, "11:00 AM"],
  ])("start hour %i reads %s", (start_hour, text) => {
    expect(
      rows(summarizeBooking(makeBookingRow({ start_hour })).visit)["Start time"]
    ).toEqual([text]);
  });

  it("says 'Just this once' for a single visit, without emphasis", () => {
    const repeat = summarizeBooking(makeBookingRow()).visit.rows.at(-1);
    expect(repeat).toEqual({ label: "Repeat", lines: ["Just this once"] });
  });

  it.each([
    ["weekly", "Weekly"],
    ["biweekly", "Every 2 weeks"],
    ["monthly", "Monthly"],
  ])("%s reads %s", (frequency, text) => {
    expect(
      rows(summarizeBooking(makeBookingRow({ frequency })).visit).Repeat
    ).toEqual([text]);
  });
});

describe("BS-02 the cleaning, with every value filled in", () => {
  const cleaning = summarizeBooking(FULL).cleaning;

  it("is titled Cleaning and keeps the rows in a fixed order", () => {
    expect(cleaning.title).toBe("Cleaning");
    expect(cleaning.rows.map((row) => row.label)).toEqual([
      "Service",
      "Rooms",
      "Main floor",
      "Extras",
      "Upholstery",
      "Custom",
    ]);
  });

  it("puts the service type and home size together", () => {
    expect(rows(cleaning).Service).toEqual([
      "Deep cleaning, 1,200 sq ft or more",
    ]);
  });

  it("counts the rooms", () => {
    expect(rows(cleaning).Rooms).toEqual(["3 bedrooms, 2 bathrooms"]);
  });

  it("names the main floor areas, in the table's order", () => {
    expect(rows(cleaning)["Main floor"]).toEqual([
      "Kitchen, Living room, Pantry, Entrance and hallways",
    ]);
  });

  it("lists the extras in one line, in plain words", () => {
    expect(rows(cleaning).Extras).toEqual([
      "Heavy pet hair, Basement, Laundry room, 6 windows, 2 staircases, Blinds on 4 windows, 3 bedsheet changes, Fridge (full), Oven",
    ]);
  });

  it("words the upholstery as the estimate card does", () => {
    expect(rows(cleaning).Upholstery).toEqual([
      "1 × 1-seater, 1 × 2-seater, 1 × 3-seater, 4 × chairs",
    ]);
  });

  it("gives the custom service and its time", () => {
    expect(rows(cleaning).Custom).toEqual([
      "Bag up the garbage and take it to the bins (1 h 30 min)",
    ]);
  });
});

describe("BS-03 only what was chosen is listed", () => {
  const cleaning = (overrides = {}) =>
    summarizeBooking(makeBookingRow(overrides)).cleaning;

  it("a plain booking has a service and its rooms, nothing else", () => {
    expect(rows(cleaning())).toEqual({
      Service: ["Regular cleaning, Under 1,200 sq ft"],
      Rooms: ["2 bedrooms, 1 bathroom"],
    });
  });

  it("leaves out a room count of zero", () => {
    expect(rows(cleaning({ bedrooms: 0, bathrooms: 1 })).Rooms).toEqual([
      "1 bathroom",
    ]);
    expect(rows(cleaning({ bedrooms: 0, bathrooms: 0 }))).not.toHaveProperty(
      "Rooms"
    );
  });

  it("says 'All areas' for the whole main floor", () => {
    expect(rows(cleaning({ main_floor: WHOLE }))["Main floor"]).toEqual([
      "All areas",
    ]);
  });

  it("has no Extras row when no extra was chosen", () => {
    expect(rows(cleaning())).not.toHaveProperty("Extras");
  });

  it.each([
    [{ fridge: "emptied" }, "Fridge (emptied out)"],
    [{ windows: 1 }, "1 window"],
    [{ staircases: 1 }, "1 staircase"],
    [{ blinds_windows: 1 }, "Blinds on 1 window"],
    [{ bedsheet_changes: 1 }, "1 bedsheet change"],
    [{ pet_hair_level: "light" }, "Light pet hair"],
    [{ has_basement: true }, "Basement"],
    [{ clean_oven: true }, "Oven"],
  ])("%j reads %s", (overrides, text) => {
    expect(rows(cleaning(overrides)).Extras).toEqual([text]);
  });

  it("says one chair in the singular", () => {
    const furniture_cleaning = {
      oneSeater: 0,
      twoSeater: 0,
      threeSeater: 0,
      chair: 1,
    };
    expect(rows(cleaning({ furniture_cleaning })).Upholstery).toEqual([
      "1 × chair",
    ]);
  });
});

describe("BS-04 the instructions", () => {
  it("puts parking and access on two lines of one Arrival row, then the notes without the visit line", () => {
    expect(summarizeBooking(FULL).instructions).toEqual({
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

  it("shows only the line that was filled in", () => {
    const only = summarizeBooking(
      makeBookingRow({ access_details: "Door code 7214" })
    ).instructions;
    expect(rows(only)).toEqual({ Arrival: ["Access: Door code 7214"] });
  });

  it("has no rows when nothing was written", () => {
    expect(summarizeBooking(makeBookingRow()).instructions.rows).toEqual([]);
  });

  it("never shows the stored visit line as a note", () => {
    const notes = summarizeBooking(
      makeBookingRow({
        frequency: "monthly",
        additional_notes: "Would like regular visits: monthly.",
      })
    ).instructions;
    expect(notes.rows).toEqual([]);
  });
});

describe("BS-05 the estimate", () => {
  it("gives the time and the four amounts, the total last", () => {
    expect(summarizeBooking(FULL).estimate).toEqual({
      time: "About 15 h 15 min",
      cells: [
        { label: "Before GST", value: "$1,832.50" },
        { label: "Travel fee", value: "$50.00" },
        { label: "GST (5%)", value: "$91.63" },
        { label: "Total", value: "$1,924.13", total: true },
      ],
    });
  });

  it("leaves out the travel fee when there is none, and never says 'included'", () => {
    const estimate = summarizeBooking(
      makeBookingRow({ travel_fee_cents: 0, city: "calgary" })
    ).estimate;
    expect(estimate.cells.map((cell) => cell.label)).toEqual([
      "Before GST",
      "GST (5%)",
      "Total",
    ]);
    expect(JSON.stringify(summarizeBooking(FULL))).not.toMatch(/included/i);
  });

  it.each([
    [2, "About 2 h"],
    [3.25, "About 3 h 15 min"],
    [0.75, "About 45 min"],
  ])("%d billed hours read %s", (billable_hours, time) => {
    expect(
      summarizeBooking(makeBookingRow({ billable_hours })).estimate.time
    ).toBe(time);
  });
});

describe("BS-06 one list of picked Extras", () => {
  const extras = {
    petHairLevel: "heavy",
    hasBasement: true,
    hasLaundryRoom: true,
    windows: 6,
    staircases: 2,
    blindsWindows: 4,
    bedsheetChanges: 3,
    fridge: "full",
    cleanOven: true,
  };

  it("the summary and the estimate name the same Extras, apart from their own rows", () => {
    const booking = makeBookingRow({
      pet_hair_level: extras.petHairLevel,
      has_basement: true,
      has_laundry_room: true,
      windows: 6,
      staircases: 2,
      blinds_windows: 4,
      bedsheet_changes: 3,
      fridge: "full",
      clean_oven: true,
    });
    const fromSummary = rows(summarizeBooking(booking).cleaning)
      .Extras[0].split(", ")
      .filter((extra) => !extra.endsWith("pet hair"))
      .map((extra) => extra.replace("Blinds on", "Blinds ·"))
      .sort();
    const fromEstimate = buildEstimateView(makeDetails(extras)).extras.sort();
    expect(fromEstimate).toEqual(fromSummary);
  });

  it("the form's counter counts each Extra the summary shows, the custom service and each upholstery kind", () => {
    const furnitureCleaning = {
      oneSeater: 1,
      twoSeater: 0,
      threeSeater: 0,
      chair: 4,
    };
    expect(
      countExtras({
        ...(extras as Parameters<typeof countExtras>[0]),
        customServiceMinutes: 90,
        furnitureCleaning,
      })
    ).toBe(9 + 1 + 2);
  });
});
