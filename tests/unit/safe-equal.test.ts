import { describe, expect, it } from "vitest";
import { safeEqual } from "@/lib/safe-equal";

describe("AU-06 safeEqual", () => {
  it.each([
    ["same", "secret", "secret", true],
    ["different", "secret", "Secret", false],
    ["shorter", "secret", "secre", false],
    ["longer", "secret", "secrets", false],
    ["empty vs empty", "", "", true],
    ["empty vs value", "", "secret", false],
    ["unicode", "pässwörd", "pässwörd", true],
    ["unicode differs", "pässwörd", "passwörd", false],
    ["very long", "x".repeat(10_000), "x".repeat(10_000), true],
    [
      "very long differs at the end",
      "x".repeat(10_000),
      "x".repeat(9_999) + "y",
      false,
    ],
  ])("%s", (_label, a, b, expected) => {
    expect(safeEqual(a, b)).toBe(expected);
  });

  it("never throws on non-string input", () => {
    expect(safeEqual(undefined as never, "x")).toBe(false);
    expect(safeEqual(null as never, null as never)).toBe(false);
    expect(safeEqual(5 as never, "5")).toBe(false);
  });
});
