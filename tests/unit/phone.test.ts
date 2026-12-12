import { describe, expect, it } from "vitest";
import { dialable } from "@/lib/phone";

describe("dialable", () => {
  it.each([
    ["(825) 561-2558", "+18255612558"],
    ["825-561-2558", "+18255612558"],
    ["1 825 561 2558", "+18255612558"],
    ["+1 (825) 561-2558", "+18255612558"],
    ["+44 20 7946 0958", "+442079460958"],
  ])("%s", (input, expected) => {
    expect(dialable(input)).toBe(expected);
  });

  it.each([
    ["an empty string", "", ""],
    ["a short local number", "561-2558", "5612558"],
    ["nine digits", "825 561 255", "825561255"],
    ["eleven digits without a leading 1", "28255612558", "28255612558"],
    ["twelve digits", "182556125580", "182556125580"],
  ])("leaves %s as bare digits", (_label, input, expected) => {
    expect(dialable(input)).toBe(expected);
  });

  it("keeps a plus that follows leading spaces", () => {
    expect(dialable("  +44 20 7946 0958")).toBe("+442079460958");
  });
});
