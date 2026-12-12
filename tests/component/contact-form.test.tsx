// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ContactFormState } from "@/actions/contact";

const sendContactMessage = vi.hoisted(() => vi.fn());
const trackContact = vi.hoisted(() => vi.fn());

vi.mock("@/actions/contact", () => ({ sendContactMessage }));
vi.mock("@/lib/meta-pixel", () => ({ trackContact, trackLead: vi.fn() }));

import { ContactForm } from "@/components/sections/ContactForm";

function respond(state: ContactFormState) {
  sendContactMessage.mockResolvedValue(state);
}

async function fillAndSend() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Full name"), "Anna Smith");
  await user.type(screen.getByLabelText("Email"), "anna@example.com");
  await user.type(
    screen.getByLabelText("How can we help?"),
    "Do you do windows?"
  );
  await user.click(screen.getByRole("button", { name: "Send message" }));
}

describe("ContactForm", () => {
  beforeEach(() => {
    sendContactMessage.mockReset();
    trackContact.mockReset();
  });

  it("starts empty with no messages", () => {
    render(<ContactForm />);
    expect(
      screen.getByRole("form", { name: "Contact form" })
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("sends what the customer typed", async () => {
    respond({ status: "success" });
    render(<ContactForm />);
    await fillAndSend();
    await waitFor(() => expect(sendContactMessage).toHaveBeenCalledTimes(1));
    const form = sendContactMessage.mock.calls[0][1] as FormData;
    expect(form.get("name")).toBe("Anna Smith");
    expect(form.get("email")).toBe("anna@example.com");
    expect(form.get("message")).toBe("Do you do windows?");
  });

  it("confirms success and tracks the contact once", async () => {
    respond({ status: "success" });
    render(<ContactForm />);
    await fillAndSend();
    expect(await screen.findByRole("status")).toHaveTextContent(
      "Thanks! Your message was sent."
    );
    expect(trackContact).toHaveBeenCalledWith("form");
    expect(trackContact).toHaveBeenCalledTimes(1);
  });

  it("shows field errors and keeps what was typed", async () => {
    respond({
      status: "error",
      errors: { email: "Please enter a valid email" },
      values: { name: "Anna Smith", email: "nope", phone: "", message: "Hi" },
    } as ContactFormState);
    render(<ContactForm />);
    await fillAndSend();
    expect(
      await screen.findByText("Please enter a valid email")
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toHaveValue("Anna Smith");
    expect(screen.getByLabelText("Email")).toHaveValue("nope");
    expect(trackContact).not.toHaveBeenCalled();
  });

  it("shows the server's form error", async () => {
    respond({ status: "error", formError: "Too many messages. Try later." });
    render(<ContactForm />);
    await fillAndSend();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Too many messages. Try later."
    );
  });

  it("falls back to a generic error with a phone hint", async () => {
    respond({ status: "error" });
    render(<ContactForm />);
    await fillAndSend();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Something went wrong. Please try again or call us."
    );
  });

  it("disables the button while sending", async () => {
    let finish: (s: ContactFormState) => void = () => {};
    sendContactMessage.mockReturnValue(new Promise((r) => (finish = r)));
    render(<ContactForm />);
    await fillAndSend();
    expect(
      await screen.findByRole("button", { name: "Sending…" })
    ).toBeDisabled();
    finish({ status: "success" });
    await screen.findByRole("status");
  });
});
