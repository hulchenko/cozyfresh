import { Linter } from "eslint";
import { describe, expect, it } from "vitest";
import { designTokenConfig } from "../../eslint.design-tokens.mjs";

const linter = new Linter();
const jsx = {
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
};

function messages(code: string, file = "src/components/Thing.tsx") {
  return linter
    .verify(
      code,
      [{ files: ["**/*.tsx"], ...jsx }, designTokenConfig] as Linter.Config[],
      file
    )
    .map((m) => m.message);
}

describe("design token lint rule", () => {
  it.each([
    '<p className="h-11 w-1/2 rounded-lg text-primary bg-card" />',
    '<a href="#faq" title="&#39;" />',
    'document.querySelector("[data-booking-flow]")',
    'cn("hover:bg-muted", on && "border-border")',
  ])("allows %s", (code) => {
    expect(messages(code)).toEqual([]);
  });

  it.each([
    ['const s = { color: "#15803d" }', "Hex color"],
    ['const s = { color: "#fff" }', "Hex color"],
    [
      '<p className="a hover:bg-gray-100 text-red-600" />',
      "Raw Tailwind color",
    ],
    ['<p className="bg-white/20" />', "Raw Tailwind color"],
    ['cn("p-2", on && "border-slate-200")', "Raw Tailwind color"],
    [
      '<p className="border-t-gray-200 ring-offset-white" />',
      "Raw Tailwind color",
    ],
    ["const c = `p-2 text-blue-500 ${x}`", "Raw Tailwind color"],
    ['<p className="sm:text-[13px]" />', "Text component"],
    ['<p className="text-sm text-muted-foreground" />', "Named text size"],
    ['cn("p-2", on && "lg:text-xl")', "Named text size"],
    ["const c = `font-bold text-9xl ${x}`", "Named text size"],
    ['<p className="text-[0.8rem]" />', "Text component"],
    ['<p className="p-2 min-[480px]:-mt-[3px]" />', "Custom class"],
    ['<p className="w-(--width)" />', "Custom class"],
    ['<span className="[&_svg]:size-4" />', "Custom class"],
    ['<span className="[mask-type:alpha]" />', "Custom class"],
    ["const c = `w-[${x}px]`", "Custom class"],
    ["<p style={{ width: 340 }} />", "Inline style"],
  ])("reports %s", (code, hint) => {
    const found = messages(code);
    expect(found).toHaveLength(1);
    expect(found[0]).toContain(hint);
  });

  it("allows a line with a disable comment and a reason", () => {
    const code =
      '// eslint-disable-next-line no-restricted-syntax -- partner brand color\nconst s = { color: "#0078ff" }';
    expect(messages(code)).toEqual([]);
  });

  it("allows named sizes in the Text component", () => {
    expect(
      messages('const s = "text-sm"', "src/components/ui/text.tsx")
    ).toEqual([]);
  });

  it("skips emails and the token module", () => {
    expect(messages('const s = "#fff"', "src/emails/shell.tsx")).toEqual([]);
    expect(messages('const s = "#fff"', "src/lib/tokens.tsx")).toEqual([]);
  });
});
