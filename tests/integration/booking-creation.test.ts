import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@react-email/components";
import {
  addBusyDay,
  book,
  getManualDayBlocks,
  getUnavailableDates,
} from "@/lib/booking-lifecycle";
import * as bookingStore from "@/lib/booking-store";
import { submitBooking } from "@/actions/booking";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { getTestDb, truncateAll } from "../setup/db";
import {
  emailsTo,
  failFor,
  resetEmails,
  sentEmails,
} from "../setup/fake-resend";
import { insertBlock, insertBooking, setStatus } from "../helpers/db-rows";
import { makeSubmission, type Overrides } from "../helpers/fixtures";

vi.mock("@/lib/booking-store", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/booking-store")>();
  return {
    ...actual,
    createBooking: vi.fn(actual.createBooking),
    generateCancellationToken: vi.fn(actual.generateCancellationToken),
  };
});

// Frozen at Tue 2026-11-03 10:00 Edmonton. Open dates: Nov 5, 6, 7 (Sat), 9, ...
const DATE = "2026-11-05";
const ADMIN = process.env.ADMIN_EMAIL!;
let n = 0;

/** A valid submission with its own email and phone, so tests never collide by accident. */
function sub(overrides: Overrides = {}): Overrides {
  n += 1;
  return makeSubmission({
    email: `customer${n}@example.com`,
    phone: `403555${String(1000 + n)}`,
    ...overrides,
  });
}

// The creator's input type is ahead of the code (city, no client flags).
const create = (overrides: Overrides = {}) => book(sub(overrides) as never);

const rows = async () =>
  (await getTestDb().from("bookings").select("*").order("created_at")).data ??
  [];

beforeEach(async () => {
  await truncateAll();
  resetEmails();
  freezeClock();
});
afterEach(() => {
  unfreezeClock();
  vi.restoreAllMocks();
});

describe("BK-01 happy path", () => {
  const submission = {
    serviceType: "deep-clean",
    squareFootage: 1200,
    bedrooms: 3,
    bathrooms: 2,
    furnitureCleaning: { oneSeater: 0, twoSeater: 1, threeSeater: 0, chair: 0 },
    petHairLevel: "light",
    city: "airdrie",
  };

  it("stores one active booking with the golden estimate", async () => {
    const result = await create(submission);
    expect(result.success).toBe(true);
    const [row] = await rows();
    expect(await rows()).toHaveLength(1);
    expect(row).toMatchObject({
      status: "active",
      booking_date: DATE,
      city: "airdrie",
      service_type: "deep-clean",
      billable_hours: 4.5,
      travel_fee_cents: 5000,
      estimated_subtotal_cents: 57500,
      gst_cents: 2875,
      estimated_total_cents: 60375,
    });
    expect(row.cancellation_token).toHaveLength(32);
    expect(result.success && result.booking.cancellation_token).toBe(
      row.cancellation_token
    );
  });

  it("stores the main floor areas in the price table's order and prices them", async () => {
    // Regular, under 1,200 sq ft: 2 bedrooms 120 + 1 bathroom 60 + kitchen 120 + pantry 25.
    await create({ mainFloor: ["pantry", "kitchen"] });
    const [row] = await rows();
    expect(row.main_floor).toEqual(["kitchen", "pantry"]);
    expect(row.billable_hours).toBe(2.75); // 325 / 2 = 162.5 min, rounded up to 2.75 h
    expect(row.estimated_subtotal_cents).toBe(24750);
  });

  it("stores the custom service, tidied, and prices its time like any other item", async () => {
    // Regular, under 1,200 sq ft: 2 bedrooms 120 + 1 bathroom 60 + 120 minutes of custom service.
    await create({
      customServiceDescription: "  Bag up   the garbage ",
      customServiceMinutes: 120,
    });
    const [row] = await rows();
    expect(row).toMatchObject({
      custom_service_description: "Bag up the garbage",
      custom_service_minutes: 120,
      billable_hours: 2.5, // 300 / 2 = 150 min
      estimated_subtotal_cents: 22500,
    });
  });

  it("refuses a custom service that has only one half", async () => {
    for (const half of [
      { customServiceDescription: "Bag up the garbage" },
      { customServiceMinutes: 60 },
    ]) {
      expect((await create(half)).success).toBe(false);
    }
    expect(await rows()).toHaveLength(0);
  });

  it("refuses an area that is not on the main floor", async () => {
    const result = await create({ mainFloor: ["garage"] });
    expect(result.success).toBe(false);
    expect(await rows()).toHaveLength(0);
  });

  it("a Calgary regular clean has no travel fee", async () => {
    await create({});
    expect(await rows()).toMatchObject([
      {
        city: "calgary",
        travel_fee_cents: 0,
        estimated_subtotal_cents: 18000,
        gst_cents: 900,
        estimated_total_cents: 18900,
      },
    ]);
  });

  it("the action returns the cancellation token of the new booking", async () => {
    const result = await submitBooking(sub() as never);
    const [row] = await rows();
    expect(result).toEqual({ token: row.cancellation_token });
  });
});

describe("BK-02 emails after a booking", () => {
  it("sends the customer a confirmation and the admin a notification", async () => {
    const result = await create({ email: "anna@example.com" });
    expect(result.success).toBe(true);
    const [row] = await rows();

    const [confirmation] = emailsTo("anna@example.com");
    expect(confirmation.subject).toMatch(/confirmed/i);
    expect(await render(confirmation.react as never)).toContain(
      `/cancel/${row.cancellation_token}`
    );

    const [notice] = emailsTo(ADMIN);
    expect(notice.subject).toContain("Nov 5");
    expect(sentEmails).toHaveLength(2);
    expect(String(confirmation.from)).toContain("test.local");
  });

  it.each(["UTC", "Pacific/Auckland", "America/Los_Angeles"])(
    "the admin subject shows the booked day in a %s server",
    async (tz) => {
      const original = process.env.TZ;
      process.env.TZ = tz;
      try {
        await create({});
        expect(emailsTo(ADMIN)[0].subject).toContain("Nov 5");
        expect(emailsTo(ADMIN)[0].subject).not.toMatch(/Nov (4|6)/);
      } finally {
        if (original === undefined) delete process.env.TZ;
        else process.env.TZ = original;
      }
    }
  );
});

describe("BK-03 / BK-04 optional details", () => {
  it("records the frequency as a column and the first line of the notes", async () => {
    await create({ frequency: "weekly", additionalNotes: "Gate code 1234" });
    expect(await rows()).toMatchObject([
      {
        frequency: "weekly",
        additional_notes: "Would like regular visits: weekly. Gate code 1234",
      },
    ]);
  });

  it("empty parking, access and notes are stored as null", async () => {
    await create({ parking: "", accessDetails: "", additionalNotes: "" });
    expect(await rows()).toMatchObject([
      {
        parking_instructions: null,
        access_details: null,
        additional_notes: null,
      },
    ]);
  });
});

describe("BK-04b the street address is required", () => {
  it.each([
    ["empty", ""],
    ["blank", "   "],
    ["too short", "12 A"],
  ])("a booking with a %s address is refused", async (_label, address) => {
    const result = await create({ address });
    expect(result).toMatchObject({ success: false });
    expect(await rows()).toHaveLength(0);
    expect(sentEmails).toHaveLength(0);
  });

  it("an address that is too long is refused", async () => {
    const result = await create({ address: "a".repeat(201) });
    expect(result).toMatchObject({ success: false });
    expect(await rows()).toHaveLength(0);
  });
});

describe("BK-04c what is stored is trimmed", () => {
  it("names, addresses and notes lose stray spaces; empty notes become null", async () => {
    const result = await create({
      name: "  Anna \t  Smith ",
      address: "  12   Oak Street  SW ",
      phone: " (403) 555-0123 ",
      parking: "   ",
      accessDetails: "  Door code 4321 ",
      additionalNotes: "   ",
    });
    expect(result.success).toBe(true);
    expect(await rows()).toMatchObject([
      {
        customer_name: "Anna Smith",
        customer_address: "12 Oak Street SW",
        customer_phone: "(403) 555-0123",
        parking_instructions: null,
        access_details: "Door code 4321",
        additional_notes: null,
      },
    ]);
  });

  it.each([
    ["a phone that is not a real number", { phone: "000-000-0000" }],
    ["an address that is only a city", { address: "Calgary" }],
    ["a name with no letters", { name: "1234" }],
  ])("refuses %s", async (_label, overrides) => {
    expect(await create(overrides)).toMatchObject({
      success: false,
    });
    expect(await rows()).toHaveLength(0);
    expect(sentEmails).toHaveLength(0);
  });
});

describe("BK-05 / BK-06 rejected submissions leave no trace", () => {
  it.each([
    ["missing city", { city: undefined }],
    ["bad email", { email: "nope" }],
    ["terms not accepted", { termsAccepted: false }],
    ["no date", { selectedDate: "" }],
    ["impossible date", { selectedDate: "2026-02-30" }],
  ])("BK-05 %s", async (_label, overrides) => {
    const result = await create(overrides);
    expect(result).toMatchObject({ success: false });
    expect(await rows()).toHaveLength(0);
    expect(sentEmails).toHaveLength(0);
  });

  it.each([
    ["today", "2026-11-03"],
    ["the past", "2026-10-30"],
    ["a Sunday", "2026-11-08"],
    ["beyond three months", "2027-02-04"],
  ])("BK-06 %s is not bookable", async (_label, selectedDate) => {
    const result = await create({ selectedDate });
    expect(result).toMatchObject({ success: false });
    expect(!result.success && result.error).toMatch(/isn't available/i);
    expect(await rows()).toHaveLength(0);
    expect(sentEmails).toHaveLength(0);
  });

  it("BK-06 tomorrow is closed after 5pm Edmonton, open before", async () => {
    freezeClock("2026-11-03T23:00:00Z");
    expect(await create({ selectedDate: "2026-11-04" })).toMatchObject({
      success: false,
    });
    freezeClock("2026-11-03T22:59:00Z");
    expect(await create({ selectedDate: "2026-11-04" })).toMatchObject({
      success: true,
    });
  });
});

describe("BK-07 to BK-10 availability", () => {
  it("BK-07 a date with an active booking is fully booked", async () => {
    await insertBooking();
    const result = await create({});
    expect(!result.success && result.error).toMatch(/fully booked/i);
    expect(await rows()).toHaveLength(1);
    expect(sentEmails).toHaveLength(0);
  });

  it("BK-08 a busy day looks the same to the customer", async () => {
    await insertBlock(DATE);
    const result = await create({});
    expect(!result.success && result.error).toMatch(/fully booked/i);
    expect(await rows()).toHaveLength(0);
  });

  it("BK-09 a cancelled booking frees its date", async () => {
    const first = await insertBooking();
    await setStatus(first.data!.id, "cancelled");
    expect(await create({})).toMatchObject({ success: true });
  });
});

describe("BK-11 / BK-12 concurrency", () => {
  it("BK-11 ten parallel submits for one date create exactly one booking", async () => {
    const results = await Promise.all(
      Array.from({ length: 10 }, () => create({}))
    );
    expect(results.filter((r) => r.success)).toHaveLength(1);
    for (const r of results.filter((r) => !r.success)) {
      expect(r.success === false && r.error).toMatch(/fully booked/i);
    }
    expect(await rows()).toHaveLength(1);
    expect(sentEmails).toHaveLength(2); // one confirmation and one admin notice
  });

  it("BK-12 a booking racing a busy day never leaves both", async () => {
    for (let round = 0; round < 10; round++) {
      await truncateAll();
      resetEmails();
      const [booking, block] = await Promise.allSettled([
        create({}),
        addBusyDay(DATE, null),
      ]);
      const booked = booking.status === "fulfilled" && booking.value.success;
      const blocked =
        block.status === "fulfilled" && block.value.status === "added";
      expect(booked && blocked, `round ${round}`).toBe(false);
      const stored = await rows();
      const blocks = await getTestDb().from("manual_day_blocks").select("id");
      expect(
        stored.length > 0 && blocks.data!.length > 0,
        `round ${round}`
      ).toBe(false);
    }
  });
});

describe("BK-14 customer email", () => {
  it("the email is stored trimmed and lower-cased", async () => {
    await create({ email: "  Anna@Example.COM " });
    expect(await rows()).toMatchObject([
      { customer_email: "anna@example.com" },
    ]);
    expect(emailsTo("anna@example.com")).toHaveLength(1);
  });
});

describe("BK-16 / BK-17 upcoming bookings per customer", () => {
  const dates = ["2026-11-05", "2026-11-06", "2026-11-07", "2026-11-09"];

  it("the fourth active booking from one email is refused", async () => {
    for (const selectedDate of dates.slice(0, 3)) {
      expect(
        await create({ email: "anna@example.com", selectedDate })
      ).toMatchObject({ success: true });
    }
    const fourth = await create({
      email: "anna@example.com",
      selectedDate: dates[3],
    });
    expect(!fourth.success && fourth.error).toMatch(/upcoming bookings/i);
    expect(await rows()).toHaveLength(3);
  });

  it("the fourth active booking from one phone is refused, however it is formatted", async () => {
    const formats = ["4035550123", "(403) 555-0123", "+1 403 555 0123"];
    for (const [i, phone] of formats.entries()) {
      expect(await create({ phone, selectedDate: dates[i] })).toMatchObject({
        success: true,
      });
    }
    const fourth = await create({
      phone: "403-555-0123",
      selectedDate: dates[3],
    });
    expect(!fourth.success && fourth.error).toMatch(/upcoming bookings/i);
  });

  it("cancelled bookings do not count toward the limit", async () => {
    for (const selectedDate of dates.slice(0, 3)) {
      await create({ email: "anna@example.com", selectedDate });
    }
    const [first] = await rows();
    await setStatus(first.id, "cancelled");
    expect(
      await create({ email: "anna@example.com", selectedDate: dates[3] })
    ).toMatchObject({ success: true });
  });
});

describe("BK-18 to BK-20 email failures never lose the booking", () => {
  it("the customer confirmation fails", async () => {
    failFor("anna@example.com");
    const result = await create({ email: "anna@example.com" });
    expect(result.success).toBe(true);
    const [row] = await rows();
    expect(row.confirmation_sent_at).toBeNull();
    expect(row.admin_notified_at).not.toBeNull();
  });

  it("the admin notification fails", async () => {
    failFor(ADMIN);
    const result = await create({ email: "anna@example.com" });
    expect(result.success).toBe(true);
    const [row] = await rows();
    expect(row.confirmation_sent_at).not.toBeNull();
    expect(row.admin_notified_at).toBeNull();
  });

  it("both fail", async () => {
    failFor("anna@example.com");
    failFor(ADMIN);
    expect((await create({ email: "anna@example.com" })).success).toBe(true);
    const [row] = await rows();
    expect(row.confirmation_sent_at).toBeNull();
    expect(row.admin_notified_at).toBeNull();
  });

  it("both succeed and are stamped", async () => {
    await create({});
    const [row] = await rows();
    expect(row.confirmation_sent_at).not.toBeNull();
    expect(row.admin_notified_at).not.toBeNull();
  });
});

describe("BK-21 / BK-22 storage failures", () => {
  it("BK-21 a failed insert shows a friendly error and sends nothing", async () => {
    vi.mocked(bookingStore.createBooking).mockRejectedValueOnce(
      new Error("Failed to create booking")
    );
    const result = await submitBooking(sub() as never);
    expect(result).toEqual({ error: expect.stringMatching(/try again/i) });
    expect(sentEmails).toHaveLength(0);
    expect(await rows()).toHaveLength(0);
  });

  it("BK-22 a token collision never overwrites the first booking", async () => {
    const first = await create({});
    const firstToken = first.success && first.booking.cancellation_token;
    vi.mocked(bookingStore.generateCancellationToken).mockReturnValueOnce(
      String(firstToken)
    );
    const second = await create({ selectedDate: "2026-11-06" });
    const stored = await rows();
    expect(
      stored.find((r) => r.cancellation_token === firstToken)?.booking_date
    ).toBe(DATE);
    if (second.success) {
      expect(second.booking.cancellation_token).not.toBe(firstToken);
      expect(stored).toHaveLength(2);
    } else {
      expect(stored).toHaveLength(1);
    }
  });
});

describe("BK-23 / BK-24 hostile input", () => {
  it("BK-23 markup in text fields is stored as typed", async () => {
    const markup = `<script>alert("x")</script>`;
    await create({
      name: markup,
      address: `1 ${markup}`,
      additionalNotes: markup,
    });
    const [row] = await rows();
    expect(row.customer_name).toBe(markup);
    expect(row.customer_address).toBe(`1 ${markup}`);
  });

  it("BK-24 the server decides status, token, prices and travel fee", async () => {
    await create({
      status: "completed",
      cancellation_token: "chosen-by-attacker",
      id: "00000000-0000-4000-8000-0000000000aa",
      estimated_subtotal: 1,
      estimated_subtotal_cents: 1,
      estimated_total_cents: 1,
      travel_fee_cents: 0,
      requiresTravelFee: false,
      city: "strathmore",
    });
    const [row] = await rows();
    expect(row.status).toBe("active");
    expect(row.cancellation_token).not.toBe("chosen-by-attacker");
    expect(row.id).not.toBe("00000000-0000-4000-8000-0000000000aa");
    expect(row).toMatchObject({
      travel_fee_cents: 5000,
      estimated_subtotal_cents: 23000,
      gst_cents: 1150,
      estimated_total_cents: 24150,
    });
  });

  it("BK-24 a filled honeypot looks like success but stores and sends nothing", async () => {
    const result = await create({ website: "http://spam.example" });
    expect(result.success).toBe(true);
    expect(await rows()).toHaveLength(0);
    expect(sentEmails).toHaveLength(0);
  });
});

describe("BK-30 closed dates", () => {
  it("lists upcoming busy days in date order", async () => {
    await insertBlock("2026-11-09", "Holiday");
    await insertBlock("2026-11-07");
    await insertBlock("2026-11-01");

    const blocks = await getManualDayBlocks();

    expect(blocks.map((b) => b.booking_date)).toEqual([
      "2026-11-07",
      "2026-11-09",
    ]);
    expect(blocks[1].note).toBe("Holiday");
  });

  it("closes today and later days that hold an active booking or a busy day", async () => {
    await insertBooking({ booking_date: "2026-11-03" });
    await insertBooking({ booking_date: "2026-11-05" });
    await insertBlock("2026-11-09");

    expect((await getUnavailableDates()).sort()).toEqual([
      "2026-11-03",
      "2026-11-05",
      "2026-11-09",
    ]);
  });

  it("leaves open past days and days whose booking is no longer active", async () => {
    await insertBooking({ booking_date: "2026-11-02" });
    await insertBlock("2026-11-01");
    const cancelled = (await insertBooking({ booking_date: "2026-11-06" }))
      .data!;
    await setStatus(cancelled.id, "cancelled");
    const completed = (await insertBooking({ booking_date: "2026-11-03" }))
      .data!;
    await setStatus(completed.id, "completed");

    expect(await getUnavailableDates()).toEqual([]);
  });
});

describe("BK-31 adding a busy day", () => {
  it("passes on a database error it does not recognise", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(addBusyDay("not-a-date", null)).rejects.toThrow(
      "Failed to create manual day block"
    );
  });
});
