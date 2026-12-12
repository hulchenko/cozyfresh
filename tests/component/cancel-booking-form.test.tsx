// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const cancelBookingByToken = vi.hoisted(() => vi.fn());
vi.mock("@/actions/cancel-booking", () => ({ cancelBookingByToken }));

import { CancelBookingForm } from "@/components/booking-status/CancelBookingForm";

const booking = {
  date: "2026-12-20",
  address: "123 Main St SW",
  estimateCents: 25000,
};

function view(late = false) {
  return render(
    <CancelBookingForm token="tok-1" late={late} booking={booking} />
  );
}

describe("CancelBookingForm", () => {
  beforeEach(() => cancelBookingByToken.mockReset());

  it("asks for confirmation and shows the booking", () => {
    view();
    expect(screen.getByText("Cancel this booking?")).toBeInTheDocument();
    expect(screen.getByText(/Sun, Dec 20, 2026/)).toBeInTheDocument();
    expect(screen.getByText(/123 Main St SW/)).toBeInTheDocument();
    expect(screen.queryByRole("note")).not.toBeInTheDocument();
  });

  it("links back to the booking page", () => {
    view();
    expect(
      screen.getByRole("link", { name: "Keep my booking" })
    ).toHaveAttribute("href", "/thank-you/tok-1");
  });

  it("warns about the late fee only when it is late", () => {
    view(true);
    expect(screen.getByRole("note")).toBeInTheDocument();
  });

  it("cancels with the token and shows the confirmation", async () => {
    cancelBookingByToken.mockResolvedValue({
      status: "cancelled",
      late: false,
    });
    view();
    await userEvent.click(
      screen.getByRole("button", { name: "Cancel booking" })
    );
    expect(cancelBookingByToken).toHaveBeenCalledWith("tok-1");
    expect(await screen.findByText("Booking cancelled")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Book again" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Home" })
    ).toBeInTheDocument();
  });

  it("tells the customer it is too late to cancel online", async () => {
    cancelBookingByToken.mockResolvedValue({
      status: "error",
      reason: "too_late",
    });
    view();
    await userEvent.click(
      screen.getByRole("button", { name: "Cancel booking" })
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "It's too late to cancel online."
    );
  });

  it("shows a retry message for other failures", async () => {
    cancelBookingByToken.mockResolvedValue({
      status: "error",
      reason: "failed",
    });
    view();
    await userEvent.click(
      screen.getByRole("button", { name: "Cancel booking" })
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Couldn't cancel"
    );
  });
});
