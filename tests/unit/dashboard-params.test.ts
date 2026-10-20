import { describe, expect, it } from "vitest";
import { parseDashboardParams } from "@/app/admin/dashboard/params";

describe("AD-16 dashboard query params", () => {
  it("defaults to active bookings", () => {
    expect(parseDashboardParams({})).toEqual({
      section: "bookings",
      status: "active",
    });
  });

  it.each(["active", "completed", "cancelled"])(
    "accepts status %s",
    (status) => {
      expect(parseDashboardParams({ status }).status).toBe(status);
    }
  );

  it("accepts the calendar section", () => {
    expect(parseDashboardParams({ section: "calendar" }).section).toBe(
      "calendar"
    );
  });

  it.each([
    ["junk", "junk"],
    ["empty", ""],
    ["a repeated param", ["completed", "cancelled"]],
    ["undefined", undefined],
    ["wrong case", "ACTIVE"],
  ])("falls back for %s", (_label, value) => {
    expect(parseDashboardParams({ status: value, section: value })).toEqual({
      section: "bookings",
      status: "active",
    });
  });
});
