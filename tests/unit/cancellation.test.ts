import { describe, expect, it } from "vitest";
import { getCancelability } from "@/lib/cancellation";
import { businessDayStart } from "@/lib/business-calendar";
import { makeBookingRow } from "../helpers/fixtures";

// Edmonton is UTC-6 all year, so the booked day (2026-11-05) starts at 06:00Z.
const booking = (overrides = {}) =>
  makeBookingRow({ booking_date: "2026-11-05", ...overrides });
const at = (iso: string) => new Date(iso);

describe("businessDayStart", () => {
  it("is midnight in the business timezone", () => {
    expect(businessDayStart("2026-11-05").toISOString()).toBe(
      "2026-11-05T06:00:00.000Z"
    );
    expect(businessDayStart("2026-07-01").toISOString()).toBe(
      "2026-07-01T06:00:00.000Z"
    );
  });
});

describe("CN-01 / CN-02 an active booking before the cutoff can be cancelled", () => {
  it("two days ahead: not late", () => {
    expect(getCancelability(booking(), at("2026-11-03T16:00:00Z"))).toEqual({
      kind: "ok",
      late: false,
    });
  });

  it("exactly 24 hours before the day starts: not late", () => {
    expect(getCancelability(booking(), at("2026-11-04T06:00:00Z"))).toEqual({
      kind: "ok",
      late: false,
    });
  });

  it("one second under 24 hours: late", () => {
    expect(getCancelability(booking(), at("2026-11-04T06:00:01Z"))).toEqual({
      kind: "ok",
      late: true,
    });
  });

  it("the evening before: late", () => {
    expect(getCancelability(booking(), at("2026-11-05T05:00:00Z"))).toEqual({
      kind: "ok",
      late: true,
    });
  });

  it("the last second before the day starts: late but allowed", () => {
    expect(getCancelability(booking(), at("2026-11-05T05:59:59Z"))).toEqual({
      kind: "ok",
      late: true,
    });
  });
});

describe("CN-03 / CN-04 from the start of the booked day, online cancelling is closed", () => {
  it.each([
    ["the moment the day starts", "2026-11-05T06:00:00Z"],
    ["the morning of", "2026-11-05T13:00:00Z"],
    ["the day after, still active", "2026-11-06T16:00:00Z"],
    ["a month later", "2026-12-05T16:00:00Z"],
  ])("%s", (_label, now) => {
    expect(getCancelability(booking(), at(now))).toEqual({ kind: "too_late" });
  });
});

describe("CN-05 / CN-06 / CN-10 other states", () => {
  const now = at("2026-11-03T16:00:00Z");

  it("no booking", () => {
    expect(getCancelability(null, now)).toEqual({ kind: "not_found" });
  });

  it("already cancelled, even after the date", () => {
    expect(getCancelability(booking({ status: "cancelled" }), now)).toEqual({
      kind: "already_cancelled",
    });
    expect(
      getCancelability(
        booking({ status: "cancelled" }),
        at("2026-12-01T00:00:00Z")
      )
    ).toEqual({
      kind: "already_cancelled",
    });
  });

  it("completed, even before the date", () => {
    expect(getCancelability(booking({ status: "completed" }), now)).toEqual({
      kind: "completed",
    });
  });
});
