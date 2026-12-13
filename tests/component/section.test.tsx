// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Section, SectionHeader } from "@/components/ui/section";

describe("Section", () => {
  it("renders a section", () => {
    render(<Section>Hello</Section>);
    expect(screen.getByText("Hello").tagName).toBe("SECTION");
  });

  it("supports id and aria-labelledby", () => {
    render(
      <Section id="about" aria-labelledby="h">
        <h2 id="h">Title</h2>
      </Section>
    );
    const el = screen.getByRole("region", { name: "Title" });
    expect(el).toHaveAttribute("id", "about");
  });
});

describe("SectionHeader", () => {
  it("renders the heading with its id and the subtitle", () => {
    render(
      <SectionHeader as="h2" id="x-heading" subtitle="Sub line">
        Title
      </SectionHeader>
    );
    const heading = screen.getByRole("heading", { name: "Title" });
    expect(heading.tagName).toBe("H2");
    expect(heading).toHaveAttribute("id", "x-heading");
    expect(screen.getByText("Sub line").tagName).toBe("P");
  });
});
