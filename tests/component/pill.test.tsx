// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pill } from "@/components/ui/pill";

describe("Pill", () => {
  it("looks different when selected", () => {
    render(
      <>
        <Pill tone="nav">Off</Pill>
        <Pill tone="nav" selected>
          On
        </Pill>
      </>
    );
    expect(screen.getByText("Off")).toHaveClass("text-foreground");
    expect(screen.getByText("Off")).not.toHaveClass("bg-accent");
    expect(screen.getByText("On")).toHaveClass("bg-accent");
  });

  it("uses the selected color of its tone", () => {
    render(
      <Pill tone="destructive" selected>
        Cancelled
      </Pill>
    );
    expect(screen.getByText("Cancelled")).toHaveClass("bg-destructive");
  });

  it("passes aria-current through only when given", () => {
    render(
      <>
        <Pill selected aria-current="page">
          Here
        </Pill>
        <Pill selected>There</Pill>
      </>
    );
    expect(screen.getByText("Here")).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("There")).not.toHaveAttribute("aria-current");
  });

  it("renders as a link with render", () => {
    render(<Pill render={<a href="/book" />}>Book</Pill>);
    expect(screen.getByRole("link", { name: "Book" })).toHaveAttribute(
      "href",
      "/book"
    );
  });

  it("renders as a button by default and does not submit forms", () => {
    render(<Pill>Go</Pill>);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute(
      "type",
      "button"
    );
  });

  it("is at least 44px tall at its normal sizes", () => {
    render(<Pill size="md">Tall</Pill>);
    expect(screen.getByText("Tall")).toHaveClass("min-h-11");
  });

  it("lets className override the look", () => {
    render(<Pill className="px-10">Wide</Pill>);
    const pill = screen.getByText("Wide");
    expect(pill).toHaveClass("px-10");
    expect(pill).not.toHaveClass("px-4");
  });
});
