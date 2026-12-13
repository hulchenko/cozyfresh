// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Text, textRoles, type TextRole } from "@/components/ui/text";

describe("Text", () => {
  it.each(Object.keys(textRoles) as TextRole[])(
    "renders the %s role",
    (role) => {
      render(
        <Text role={role} className="mt-4">
          Hello
        </Text>
      );
      const el = screen.getByText("Hello");
      expect(el.tagName.toLowerCase()).toBe(textRoles[role].tag);
      expect(el).toHaveClass("mt-4");
      expect(textRoles[role].classes).not.toMatch(/text-\[|text-[23]xs/);
    }
  );

  it("changes the tag and keeps the role", () => {
    render(
      <Text role="heading" as="h1">
        Page
      </Text>
    );
    const el = screen.getByRole("heading", { level: 1, name: "Page" });
    expect(el).toHaveClass(...textRoles.heading.classes.split(" "));
  });
});
