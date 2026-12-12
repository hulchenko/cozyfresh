import { beforeEach, describe, expect, it, vi } from "vitest";

type Result = { data: unknown; error: unknown };

const db = vi.hoisted(() => ({
  results: [] as Result[],
  from: vi.fn(),
}));

vi.mock("@/lib/supabase-client", () => ({
  getServerSupabaseClient: () => ({ from: db.from }),
}));

import {
  StoreError,
  cancelBooking,
  claimReminder,
  completeBooking,
  countUpcomingBookings,
  createBooking,
  createManualDayBlock,
  deleteManualDayBlock,
  getBookingById,
  getBookingByToken,
  getBookingsByStatus,
  getManualDayBlocks,
  getTomorrowBooking,
  getUnavailableDates,
  markAdminNotified,
  markConfirmationSent,
  releaseReminder,
} from "@/lib/booking-store";
import type { BookingInsert } from "@/types/database";

function query(result: Result) {
  const builder: Record<string, unknown> = {};
  for (const method of [
    "select",
    "insert",
    "update",
    "delete",
    "eq",
    "gte",
    "is",
    "order",
  ]) {
    builder[method] = () => builder;
  }
  builder.single = async () => result;
  builder.maybeSingle = async () => result;
  builder.then = (
    resolve: (r: Result) => unknown,
    reject: (e: unknown) => unknown
  ) => Promise.resolve(result).then(resolve, reject);
  return builder;
}

function respond(...results: Result[]) {
  db.results = results;
}

const dbDown = {
  data: null,
  error: { code: "08006", message: "connection lost" },
};
const VALID_TOKEN = "a".repeat(32);

beforeEach(() => {
  db.results = [];
  db.from.mockReset();
  db.from.mockImplementation(() =>
    query(db.results.shift() ?? { data: null, error: null })
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("write failures keep the database error code", () => {
  it("createBooking throws a StoreError with the SQLSTATE and detail", async () => {
    respond({
      data: null,
      error: { code: "23P01", message: "overlapping booking" },
    });

    const error = await createBooking({} as BookingInsert).catch((e) => e);

    expect(error).toBeInstanceOf(StoreError);
    expect(error).toMatchObject({
      message: "Failed to create booking",
      code: "23P01",
      details: "overlapping booking",
    });
  });

  it("createBooking throws a StoreError without a code when no row comes back", async () => {
    respond({ data: null, error: null });

    const error = await createBooking({} as BookingInsert).catch((e) => e);

    expect(error).toBeInstanceOf(StoreError);
    expect(error.code).toBeUndefined();
    expect(error.details).toBeUndefined();
  });

  it("createManualDayBlock throws a StoreError with the SQLSTATE", async () => {
    respond({ data: null, error: { code: "23505", message: "duplicate key" } });

    await expect(createManualDayBlock("2027-01-04")).rejects.toMatchObject({
      message: "Failed to create manual day block",
      code: "23505",
    });
  });
});

describe("database failures throw a named error", () => {
  it.each([
    [
      "deleteManualDayBlock",
      () => deleteManualDayBlock("id-1"),
      "Failed to delete manual day block",
    ],
    [
      "countUpcomingBookings",
      () => countUpcomingBookings("a@b.co", "4035550199"),
      "Failed to count bookings",
    ],
    ["claimReminder", () => claimReminder("id-1"), "Failed to claim reminder"],
    [
      "getBookingsByStatus",
      () => getBookingsByStatus("active"),
      "Failed to fetch bookings",
    ],
    ["cancelBooking", () => cancelBooking("id-1"), "Failed to cancel booking"],
    [
      "completeBooking",
      () => completeBooking("id-1"),
      "Failed to complete booking",
    ],
    [
      "getTomorrowBooking",
      () => getTomorrowBooking(),
      "Failed to fetch tomorrow booking",
    ],
    [
      "getManualDayBlocks",
      () => getManualDayBlocks(),
      "Failed to fetch manual day blocks",
    ],
    [
      "releaseReminder",
      () => releaseReminder("id-1"),
      "Failed to update booking",
    ],
    [
      "markConfirmationSent",
      () => markConfirmationSent("id-1"),
      "Failed to update booking",
    ],
    [
      "markAdminNotified",
      () => markAdminNotified("id-1"),
      "Failed to update booking",
    ],
  ])("%s", async (_name, call, message) => {
    respond(dbDown);

    await expect(call()).rejects.toThrow(message);
  });

  it("an update that returns no row fails like a database error", async () => {
    respond({ data: null, error: null });

    await expect(markConfirmationSent("id-1")).rejects.toThrow(
      "Failed to update booking"
    );
  });

  it("getUnavailableDates fails when the bookings query fails", async () => {
    respond(dbDown, { data: [], error: null });

    await expect(getUnavailableDates()).rejects.toThrow(
      "Failed to fetch bookings"
    );
  });
});

describe("lookups return null when the database fails", () => {
  it("getBookingById", async () => {
    respond(dbDown);

    expect(await getBookingById("id-1")).toBeNull();
  });

  it("getBookingByToken", async () => {
    respond(dbDown);

    expect(await getBookingByToken(VALID_TOKEN)).toBeNull();
  });

  it.each(["", "short", `${VALID_TOKEN}a`, `${"a".repeat(31)}!`])(
    "getBookingByToken rejects the token %j without a query",
    async (token) => {
      expect(await getBookingByToken(token)).toBeNull();
      expect(db.from).not.toHaveBeenCalled();
    }
  );
});

describe("empty results", () => {
  it("countUpcomingBookings counts zero when no rows come back", async () => {
    respond({ data: null, error: null });

    expect(await countUpcomingBookings("a@b.co", "4035550199")).toEqual({
      byEmail: 0,
      byPhone: 0,
    });
  });

  it("claimReminder returns false when another run took the reminder", async () => {
    respond({ data: null, error: null });

    expect(await claimReminder("id-1")).toBe(false);
  });

  it("claimReminder returns true when it takes the reminder", async () => {
    respond({ data: { id: "id-1" }, error: null });

    expect(await claimReminder("id-1")).toBe(true);
  });

  it("getBookingsByStatus returns an empty list for null data", async () => {
    respond({ data: null, error: null });

    expect(await getBookingsByStatus("cancelled")).toEqual([]);
  });

  it("getManualDayBlocks returns an empty list for null data", async () => {
    respond({ data: null, error: null });

    expect(await getManualDayBlocks()).toEqual([]);
  });

  it("getUnavailableDates merges booked and blocked dates without repeats", async () => {
    respond(
      {
        data: [{ booking_date: "2027-01-04" }, { booking_date: "2027-01-05" }],
        error: null,
      },
      {
        data: [{ booking_date: "2027-01-05" }, { booking_date: "2027-01-06" }],
        error: null,
      }
    );

    expect((await getUnavailableDates()).sort()).toEqual([
      "2027-01-04",
      "2027-01-05",
      "2027-01-06",
    ]);
  });

  it("getUnavailableDates returns only blocks when bookings data is null", async () => {
    respond(
      { data: null, error: null },
      { data: [{ booking_date: "2027-01-06" }], error: null }
    );

    expect(await getUnavailableDates()).toEqual(["2027-01-06"]);
  });
});
