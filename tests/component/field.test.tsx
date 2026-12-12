// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Field } from "@/components/ui/field";

describe("Field", () => {
  it("labels the input and passes typing through", async () => {
    const onChange = vi.fn();
    render(<Field id="name" label="Name" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Name"), "Ann");
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it("is at least 44px tall", () => {
    render(<Field id="name" label="Name" />);
    expect(screen.getByLabelText("Name")).toHaveClass("h-11");
  });

  it("announces the error and links it to the input", () => {
    render(<Field id="email" label="Email" error="Enter an email" />);
    const input = screen.getByLabelText("Email");
    expect(screen.getByRole("alert")).toHaveTextContent("Enter an email");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("Enter an email");
  });

  it("links the hint to the input", () => {
    render(<Field id="email" label="Email" hint="We send updates here" />);
    expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(
      "We send updates here"
    );
  });

  it("renders a textarea when multiline", () => {
    render(<Field id="msg" label="Message" multiline />);
    expect(screen.getByLabelText("Message").tagName).toBe("TEXTAREA");
  });

  it("marks required fields", () => {
    render(<Field id="name" label="Name" required />);
    expect(screen.getByLabelText("Name")).toHaveAttribute(
      "aria-required",
      "true"
    );
  });
});
