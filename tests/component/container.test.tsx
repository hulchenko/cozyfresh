// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Container } from "@/components/ui/container";

describe("Container", () => {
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
