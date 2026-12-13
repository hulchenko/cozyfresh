// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pill } from "@/components/ui/pill";

describe("Pill", () => {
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
    const link = screen.getByRole("link", { name: "Book" });
    expect(link).toHaveAttribute("href", "/book");
    expect(link).not.toHaveAttribute("type");
  });

  it("renders as a button by default and does not submit forms", () => {
    render(<Pill>Go</Pill>);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute(
      "type",
      "button"
    );
  });

  it("cannot be clicked when disabled", () => {
    render(<Pill disabled>Nope</Pill>);
    expect(screen.getByRole("button", { name: "Nope" })).toBeDisabled();
  });
});
