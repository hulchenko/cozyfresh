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
});
