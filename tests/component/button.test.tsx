// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("is at least 44px tall in both sizes", () => {
    render(
      <>
        <Button>Default</Button>
        <Button size="lg">Large</Button>
      </>
    );
    expect(screen.getByRole("button", { name: "Default" })).toHaveClass(
      "min-h-11"
    );
    expect(screen.getByRole("button", { name: "Large" })).toHaveClass(
      "min-h-14"
    );
  });

  it("does not submit a form unless asked", () => {
    render(<Button>Plain</Button>);
    expect(screen.getByRole("button", { name: "Plain" })).toHaveAttribute(
      "type",
      "button"
    );
  });

  it("does not click while disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("blocks clicks and says it is busy while loading", async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>
    );
    const button = screen.getByRole("button", { name: "Save" });
    await userEvent.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("renders as a link with asChild", () => {
    render(
      <Button asChild>
        <a href="/book">Book now</a>
      </Button>
    );
    const link = screen.getByRole("link", { name: "Book now" });
    expect(link).toHaveAttribute("href", "/book");
    expect(link).toHaveClass("min-h-11");
  });
});
