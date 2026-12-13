// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Container } from "@/components/ui/container";

describe("Container", () => {
  it("renders a div with the page width by default", () => {
    render(<Container>Hello</Container>);
    const el = screen.getByText("Hello");
    expect(el.tagName).toBe("DIV");
    expect(el).toHaveClass(
      "mx-auto",
      "max-w-7xl",
      "px-4",
      "sm:px-6",
      "lg:px-8"
    );
  });

  it("uses a narrower width for prose", () => {
    render(<Container width="prose">Hello</Container>);
    const el = screen.getByText("Hello");
    expect(el).toHaveClass("max-w-4xl", "px-4", "sm:px-6", "lg:px-8");
    expect(el).not.toHaveClass("max-w-7xl");
  });

  it("lets className override the width", () => {
    render(<Container className="max-w-2xl mt-4">Hello</Container>);
    const el = screen.getByText("Hello");
    expect(el).toHaveClass("max-w-2xl", "mt-4");
    expect(el).not.toHaveClass("max-w-7xl");
  });

  it("passes extra props through", () => {
    render(
      <Container data-testid="box" id="x">
        Hello
      </Container>
    );
    expect(screen.getByTestId("box")).toHaveAttribute("id", "x");
  });

  it("renders another element with as", () => {
    render(<Container as="header">Hello</Container>);
    expect(screen.getByText("Hello").tagName).toBe("HEADER");
  });
});
