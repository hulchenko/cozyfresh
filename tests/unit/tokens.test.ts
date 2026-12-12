import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { emailColors } from "@/lib/tokens";

const SRC = path.resolve(__dirname, "../../src");
const theme = readFileSync(path.join(SRC, "app/globals.css"), "utf8").split(
  "@keyframes"
)[0];

const themeNames = (prefix: string) =>
  [...theme.matchAll(new RegExp(`--${prefix}-([a-z0-9-]+):`, "g"))].map(
    (m) => m[1]
  );

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}
const sources = sourceFiles(SRC).map((file) => readFileSync(file, "utf8"));

describe("design tokens", () => {
  it("gives emails the same hex values as the web color roles", () => {
    for (const [role, hex] of Object.entries(emailColors)) {
      const name = role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
      const web = theme.match(
        new RegExp(`--color-${name}:\\s*(#[0-9a-f]+)`, "i")
      );
      expect(web, `no web color role "${name}"`).not.toBeNull();
      expect(web![1].toLowerCase()).toBe(hex.toLowerCase());
    }
  });

  it("defines every color role that a class refers to", () => {
    const roles = new Set(themeNames("color"));
    const used = sources.flatMap((text) => [
      ...text.matchAll(
        /\b(?:text|bg|border|ring|fill|stroke|outline|decoration|from|via|to)-([a-z]+(?:-[a-z]+)*-(?:foreground|dark|light|tint))\b/g
      ),
    ]);
    const undefinedRoles = used.map((m) => m[1]).filter((r) => !roles.has(r));
    expect(undefinedRoles).toEqual([]);
  });

  it("has one font", () => {
    expect(themeNames("font")).toEqual(["sans"]);
    const oldNames = sources.filter((text) =>
      /\bfont-(heading|headline|body)\b/.test(text)
    );
    expect(oldNames).toHaveLength(0);
  });
});
