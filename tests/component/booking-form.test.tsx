// @vitest-environment jsdom
import { Activity, Suspense, use, act } from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { freezeClock, unfreezeClock } from "../setup/clock";

const push = vi.hoisted(() => vi.fn());
const refresh = vi.hoisted(() => vi.fn());
const submitBooking = vi.hoisted(() => vi.fn());
const trackLead = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
}));
vi.mock("@/actions/booking", () => ({ submitBooking }));
vi.mock("@/lib/meta-pixel", () => ({ trackLead, trackContact: vi.fn() }));

import { BookingForm } from "@/components/booking-form/BookingForm";
import {
  ClosedDaysReady,
  NextAvailableDateSkeleton,
  type ClosedDays,
} from "@/components/booking-form/closed-days";

const NEXT = "2026-12-14";

function closedDays(nextAvailable: string | null, unavailableDates: string[]) {
  return (
    <ClosedDaysReady
      unavailableDates={unavailableDates}
      nextAvailable={nextAvailable}
    />
  );
}

function view(
  props: { unavailableDates?: string[]; nextAvailable?: string | null } = {}
) {
  const nextAvailable =
    props.nextAvailable === undefined ? NEXT : props.nextAvailable;
  return render(
    <BookingForm
      closedDays={closedDays(nextAvailable, props.unavailableDates ?? [])}
    />
  );
}

function PendingClosedDays({ promise }: { promise: Promise<ClosedDays> }) {
  const days = use(promise);
  return <ClosedDaysReady {...days} />;
}

async function fillContact(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Your name *"), "Anna Smith");
  await user.type(screen.getByLabelText("Email *"), "anna@example.com");
  await user.type(screen.getByLabelText("Phone *"), "4035550123");
  await user.type(
    screen.getByLabelText("Street address, with unit # if any *"),
    "123 Main St SW"
  );
}

async function pickWholeMainFloor(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("radio", { name: /Whole main floor/ }));
}

function sendButtons() {
  return screen.getAllByRole("button", { name: /Send my booking request/ });
}

describe("BookingForm", () => {
  beforeEach(() => {
    freezeClock("2026-12-11T15:00:00Z");
    push.mockReset();
    refresh.mockReset();
    submitBooking.mockReset();
    trackLead.mockReset();
  });
  afterEach(unfreezeClock);

  it("keeps the day buttons disabled while closed days load", async () => {
    let resolveDays: (days: ClosedDays) => void = () => {};
    const promise = new Promise<ClosedDays>((resolve) => {
      resolveDays = resolve;
    });
    render(
      <BookingForm
        closedDays={
          <Suspense fallback={<NextAvailableDateSkeleton />}>
            <PendingClosedDays promise={promise} />
          </Suspense>
        }
      />
    );

    const next = screen.getByRole("radio", { name: /Next available day/ });
    const choose = screen.getByRole("radio", { name: /Choose a date/ });
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(choose).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveAccessibleName(/Loading available days/);
    expect(screen.queryByText("Wed, Dec 30")).not.toBeInTheDocument();
    expect(document.querySelector("[data-slot=skeleton]")).toBeInTheDocument();
    expect(next).toHaveAccessibleName(/Earliest we can come/);
    expect(next).not.toHaveAccessibleName(/Call or text us/);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Tell us about your home" })
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "9:00 AM" })).toBeEnabled();
    expect(sendButtons()[0]).toBeEnabled();

    await act(async () => {
      resolveDays({ unavailableDates: [], nextAvailable: NEXT });
      await promise;
    });

    await waitFor(() => {
      expect(next).not.toHaveAttribute("aria-disabled", "true");
    });
    expect(choose).not.toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveAccessibleName(/Mon, Dec 14/);
    expect(
      screen.queryByText("Loading available days")
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("shows the page headings and every section", () => {
    view();
    expect(
      screen.getByRole("heading", { name: "Book your cleaning" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Tell us about your home" })
    ).toBeInTheDocument();
    expect(screen.getByText("Type of cleaning")).toBeInTheDocument();
    expect(screen.getAllByText("Repeat this visit").length).toBeGreaterThan(0);
    expect(screen.getByText("Start time")).toBeInTheDocument();
  });

  it("starts on the next available day", () => {
    view();
    expect(
      screen.getByRole("radio", { name: /Next available day/ })
    ).toBeChecked();
  });

  it("falls back to picking a date when no day is open", () => {
    view({ nextAvailable: null });
    expect(screen.getByRole("radio", { name: /Choose a date/ })).toBeChecked();
    expect(
      screen.getByRole("radio", { name: /Next available day/ })
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("blocks an empty form, shows errors and does not call the server", async () => {
    const user = userEvent.setup();
    view();
    await user.click(sendButtons()[0]);
    expect(submitBooking).not.toHaveBeenCalled();
    expect(await screen.findAllByRole("alert")).not.toHaveLength(0);
    expect(screen.getByLabelText("Your name *")).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });

  it("clears a field's error once the customer types in it", async () => {
    const user = userEvent.setup();
    view();
    await user.click(sendButtons()[0]);
    const name = screen.getByLabelText("Your name *");
    expect(name).toHaveAttribute("aria-invalid", "true");
    await user.type(name, "A");
    expect(name).not.toHaveAttribute("aria-invalid", "true");
  });

  it("sends a complete booking, tracks the lead and goes to the thank-you page", async () => {
    submitBooking.mockResolvedValue({ token: "tok-9" });
    const user = userEvent.setup();
    view();
    await fillContact(user);
    await pickWholeMainFloor(user);
    await user.click(sendButtons()[0]);

    await waitFor(() => expect(push).toHaveBeenCalledWith("/thank-you/tok-9"));
    expect(trackLead).toHaveBeenCalledWith("tok-9");
    const sent = submitBooking.mock.calls[0][0];
    expect(sent).toMatchObject({
      name: "Anna Smith",
      email: "anna@example.com",
      address: "123 Main St SW",
      selectedDate: NEXT,
      termsAccepted: true,
      bedrooms: 2,
      bathrooms: 1,
    });
    expect(sent.phone).toContain("403");
  });

  it("shows the server's message and stays on the page", async () => {
    submitBooking.mockResolvedValue({ error: "This date is fully booked." });
    const user = userEvent.setup();
    view();
    await fillContact(user);
    await pickWholeMainFloor(user);
    await user.click(sendButtons()[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This date is fully booked."
    );
    expect(push).not.toHaveBeenCalled();
    expect(trackLead).not.toHaveBeenCalled();
  });

  it("shows a generic message when the request throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    submitBooking.mockRejectedValue(new Error("network"));
    const user = userEvent.setup();
    view();
    await fillContact(user);
    await pickWholeMainFloor(user);
    await user.click(sendButtons()[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We could not send your booking. Please try again."
    );
    expect(push).not.toHaveBeenCalled();
  });

  it("shows Sending... and blocks a second send while waiting", async () => {
    let finish: (v: { token: string }) => void = () => {};
    submitBooking.mockReturnValue(new Promise((r) => (finish = r)));
    const user = userEvent.setup();
    view();
    await fillContact(user);
    await pickWholeMainFloor(user);
    await user.click(sendButtons()[0]);
    await waitFor(() =>
      expect(screen.getAllByText("Sending...").length).toBeGreaterThan(0)
    );
    for (const b of screen.getAllByRole("button", {
      name: /Send my booking request/,
    })) {
      expect(b).toBeDisabled();
    }
    finish({ token: "t" });
    await waitFor(() => expect(push).toHaveBeenCalled());
    expect(submitBooking).toHaveBeenCalledTimes(1);
  });

  it("changes the estimate when the home gets bigger", async () => {
    const user = userEvent.setup();
    view();
    const before = screen.getAllByText(/\$\d/)[0].textContent;
    for (let i = 0; i < 3; i++) {
      await user.click(
        screen.getByRole("button", { name: "Increase Bedrooms" })
      );
    }
    expect(screen.getAllByText(/\$\d/)[0].textContent).not.toBe(before);
  });

  it("opens the extras dialog and the notes dialog", async () => {
    const user = userEvent.setup();
    view();
    await user.click(screen.getByRole("button", { name: /Anything extra\?/ }));
    expect(
      await screen.findByRole("button", { name: "Close" })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Close" })
      ).not.toBeInTheDocument()
    );

    await user.click(
      screen.getByRole("button", { name: /Anything we should know\?|notes/i })
    );
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText("Anything we should know?")
    ).toBeInTheDocument();
  });

  it("starts a fresh form and refreshes the days when the customer comes back", async () => {
    const form = (mode: "visible" | "hidden") => (
      <Activity mode={mode}>
        <BookingForm closedDays={closedDays("2026-12-14", [])} />
      </Activity>
    );
    const { rerender } = render(form("visible"));
    await userEvent.type(screen.getByLabelText("Your name *"), "Ann");
    expect(refresh).not.toHaveBeenCalled();

    rerender(form("hidden"));
    rerender(form("visible"));

    expect(refresh).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("Your name *")).toHaveValue("");
  });
});
