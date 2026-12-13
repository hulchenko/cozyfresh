// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Section, SectionSubtitle } from "@/components/ui/section";

describe("Section", () => {
  it("renders a section with the default spacing", () => {
    render(<Section>Hello</Section>);
    const el = screen.getByText("Hello");
    expect(el.tagName).toBe("SECTION");
    expect(el).toHaveClass("pt-12", "pb-8", "sm:pt-24", "sm:pb-16");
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

  it("adds the anchor offset only when asked", () => {
    const { rerender } = render(<Section>Hello</Section>);
    expect(screen.getByText("Hello")).not.toHaveClass("scroll-mt-8");
    rerender(<Section anchor>Hello</Section>);
    expect(screen.getByText("Hello")).toHaveClass(
      "scroll-mt-8",
      "sm:scroll-mt-0"
    );
  });

  it("has compact and below-header spacing", () => {
    const { rerender } = render(<Section spacing="compact">Hello</Section>);
    expect(screen.getByText("Hello")).toHaveClass("py-8", "sm:py-12");
    rerender(<Section spacing="belowHeader">Hello</Section>);
    expect(screen.getByText("Hello")).toHaveClass("pt-40", "pb-16");
  });

  it("lets className override spacing", () => {
    render(<Section className="pt-4">Hello</Section>);
    const el = screen.getByText("Hello");
    expect(el).toHaveClass("pt-4");
    expect(el).not.toHaveClass("pt-12");
  });
});

describe("SectionSubtitle", () => {
  it("renders a centered body paragraph", () => {
    render(<SectionSubtitle className="mb-4">Sub</SectionSubtitle>);
    const el = screen.getByText("Sub");
    expect(el.tagName).toBe("P");
    expect(el).toHaveClass("mx-auto", "max-w-2xl", "mb-4");
  });
});
