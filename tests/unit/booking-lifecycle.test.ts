import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({
  cancelBooking: vi.fn(),
  claimReminder: vi.fn(),
  completeBooking: vi.fn(),
  countUpcomingBookings: vi.fn(),
  createBooking: vi.fn(),
  createManualDayBlock: vi.fn(),
  getBookingById: vi.fn(),
  getBookingByToken: vi.fn(),
  getTomorrowBooking: vi.fn(),
  markAdminNotified: vi.fn(),
  markConfirmationSent: vi.fn(),
  releaseReminder: vi.fn(),
}));

const mail = vi.hoisted(() => ({
  sendAdminBookingNotification: vi.fn(),
  sendAdminCancellationNotification: vi.fn(),
  sendBookingConfirmation: vi.fn(),
  sendCancellationEmail: vi.fn(),
  sendReminderEmail: vi.fn(),
}));

vi.mock("@/lib/booking-store", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/booking-store")>()),
  ...store,
}));
vi.mock("@/lib/mailer", () => mail);

import {
  addBusyDay,
  book,
  cancel,
  complete,
  remindTomorrow,
} from "@/lib/booking-lifecycle";
import { StoreError } from "@/lib/booking-store";
import { freezeClock, unfreezeClock } from "../setup/clock";
import { makeBookingRow, makeSubmission } from "../helpers/fixtures";

const storeError = (code: string, details?: string) =>
  new StoreError("db failed", code, details);

beforeEach(() => {
  vi.resetAllMocks();
  freezeClock("2026-11-03T16:00:00Z");
  store.countUpcomingBookings.mockResolvedValue({ byEmail: 0, byPhone: 0 });
  store.releaseReminder.mockResolvedValue(undefined);
  store.createBooking.mockImplementation(async (insert) =>
    makeBookingRow(insert)
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  unfreezeClock();
  vi.restoreAllMocks();
});

describe("book", () => {
  it("stores a valid booking, sends both emails and returns the estimate", async () => {
    const result = await book(makeSubmission() as never);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.booking.booking_date).toBe("2026-11-05");
    expect(result.billableHours).toBeGreaterThan(0);
    expect(result.estimatedTotal).toBeGreaterThan(0);
    expect(store.createBooking).toHaveBeenCalledOnce();
    expect(mail.sendBookingConfirmation).toHaveBeenCalledOnce();
    expect(mail.sendAdminBookingNotification).toHaveBeenCalledOnce();
    expect(store.markConfirmationSent).toHaveBeenCalledWith(result.booking.id);
    expect(store.markAdminNotified).toHaveBeenCalledWith(result.booking.id);
  });

  it("stores the picked date, an active status and a fresh cancellation token", async () => {
    await book(makeSubmission() as never);

    const insert = store.createBooking.mock.calls[0][0];
    expect(insert).toMatchObject({
      booking_date: "2026-11-05",
      status: "active",
      customer_email: "anna@example.com",
      parking_instructions: null,
      access_details: null,
    });
    expect(insert.cancellation_token).toMatch(/^[\w-]{32}$/);
  });

  it("returns a fake success and touches nothing when the hidden field is filled", async () => {
    const result = await book(
      makeSubmission({ website: "http://spam.example" }) as never
    );

    expect(result.success).toBe(true);
    expect(store.countUpcomingBookings).not.toHaveBeenCalled();
    expect(store.createBooking).not.toHaveBeenCalled();
    expect(mail.sendBookingConfirmation).not.toHaveBeenCalled();
  });

  it("treats a whitespace-only hidden field as empty", async () => {
    await book(makeSubmission({ website: "   " }) as never);

    expect(store.createBooking).toHaveBeenCalledOnce();
  });

  it("rejects invalid details with the validation messages", async () => {
    const result = await book(makeSubmission({ email: "nope" }) as never);

    expect(result).toMatchObject({
      success: false,
      reason: "invalid_details",
      error: "Invalid booking details.",
    });
    expect(result.success === false && result.details).toBeTruthy();
    expect(store.createBooking).not.toHaveBeenCalled();
  });

  it.each([
    ["a Sunday", "2026-11-08"],
    ["today", "2026-11-03"],
    ["a past day", "2026-10-01"],
    ["more than three months out", "2027-03-01"],
  ])("rejects %s as unavailable", async (_name, selectedDate) => {
    const result = await book(makeSubmission({ selectedDate }) as never);

    expect(result).toMatchObject({
      success: false,
      reason: "date_unavailable",
    });
    expect(store.countUpcomingBookings).not.toHaveBeenCalled();
  });

  it("rejects a malformed date as invalid details", async () => {
    const result = await book(
      makeSubmission({ selectedDate: "2026-13-45" }) as never
    );

    expect(result).toMatchObject({ success: false, reason: "invalid_details" });
    expect(store.createBooking).not.toHaveBeenCalled();
  });

  it.each([
    ["email", { byEmail: 3, byPhone: 0 }],
    ["phone", { byEmail: 0, byPhone: 3 }],
  ])(
    "blocks a customer at three upcoming bookings by %s",
    async (_n, counts) => {
      store.countUpcomingBookings.mockResolvedValue(counts);

      const result = await book(makeSubmission() as never);

      expect(result).toMatchObject({
        success: false,
        reason: "too_many_upcoming",
      });
      expect(store.createBooking).not.toHaveBeenCalled();
    }
  );

  it("allows a customer with two upcoming bookings", async () => {
    store.countUpcomingBookings.mockResolvedValue({ byEmail: 2, byPhone: 2 });

    const result = await book(makeSubmission() as never);

    expect(result.success).toBe(true);
  });

  it.each(["CF001", "CF002"])(
    "reports a full day when the database raises %s",
    async (code) => {
      store.createBooking.mockRejectedValue(storeError(code));

      const result = await book(makeSubmission() as never);

      expect(result).toMatchObject({ success: false, reason: "fully_booked" });
      expect(mail.sendBookingConfirmation).not.toHaveBeenCalled();
    }
  );

  it("rethrows other database errors", async () => {
    store.createBooking.mockRejectedValue(storeError("08006"));

    await expect(book(makeSubmission() as never)).rejects.toMatchObject({
      code: "08006",
    });
  });

  it("retries with a new token after a token clash", async () => {
    store.createBooking
      .mockRejectedValueOnce(storeError("23505", "cancellation_token"))
      .mockImplementationOnce(async (insert) => makeBookingRow(insert));

    const result = await book(makeSubmission() as never);

    expect(result.success).toBe(true);
    expect(store.createBooking).toHaveBeenCalledTimes(2);
    const [first, second] = store.createBooking.mock.calls.map(
      ([insert]) => insert.cancellation_token
    );
    expect(first).not.toBe(second);
  });

  it("gives up after three token clashes", async () => {
    store.createBooking.mockRejectedValue(
      storeError("23505", "cancellation_token")
    );

    await expect(book(makeSubmission() as never)).rejects.toMatchObject({
      code: "23505",
    });
    expect(store.createBooking).toHaveBeenCalledTimes(3);
  });

  it("does not retry a unique violation on another column", async () => {
    store.createBooking.mockRejectedValue(storeError("23505", "booking_date"));

    await expect(book(makeSubmission() as never)).rejects.toBeInstanceOf(
      StoreError
    );
    expect(store.createBooking).toHaveBeenCalledOnce();
  });

  it("still succeeds and skips the sent flag when the confirmation email fails", async () => {
    mail.sendBookingConfirmation.mockRejectedValue(new Error("resend down"));

    const result = await book(makeSubmission() as never);

    expect(result.success).toBe(true);
    expect(store.markConfirmationSent).not.toHaveBeenCalled();
    expect(mail.sendAdminBookingNotification).toHaveBeenCalledOnce();
    expect(store.markAdminNotified).toHaveBeenCalledOnce();
  });

  it("still succeeds when the admin notification fails", async () => {
    mail.sendAdminBookingNotification.mockRejectedValue(new Error("down"));

    const result = await book(makeSubmission() as never);

    expect(result.success).toBe(true);
    expect(store.markConfirmationSent).toHaveBeenCalledOnce();
    expect(store.markAdminNotified).not.toHaveBeenCalled();
  });
});

describe("cancel", () => {
  const future = (overrides = {}) =>
    makeBookingRow({ booking_date: "2026-11-10", ...overrides });

  it("lets a customer cancel by token and emails both sides", async () => {
    const booking = future();
    store.getBookingByToken.mockResolvedValue(booking);
    store.cancelBooking.mockResolvedValue({ ...booking, status: "cancelled" });

    const result = await cancel("token", { by: "customer" });

    expect(result).toEqual({ status: "cancelled", late: false });
    expect(store.cancelBooking).toHaveBeenCalledWith(booking.id, {
      late: false,
    });
    expect(mail.sendCancellationEmail).toHaveBeenCalledOnce();
    expect(mail.sendAdminCancellationNotification).toHaveBeenCalledOnce();
  });

  it("marks a customer cancellation under 24 hours before the day as late", async () => {
    store.getBookingByToken.mockResolvedValue(
      makeBookingRow({ booking_date: "2026-11-04" })
    );
    store.cancelBooking.mockResolvedValue(makeBookingRow());

    const result = await cancel("token", { by: "customer" });

    expect(result).toEqual({ status: "cancelled", late: true });
    expect(store.cancelBooking).toHaveBeenCalledWith(expect.any(String), {
      late: true,
    });
  });

  it("looks admins up by booking id, not token", async () => {
    store.getBookingById.mockResolvedValue(future());
    store.cancelBooking.mockResolvedValue(future());

    await cancel("booking-id", { by: "admin" });

    expect(store.getBookingById).toHaveBeenCalledWith("booking-id");
    expect(store.getBookingByToken).not.toHaveBeenCalled();
  });

  it("refuses an unknown booking", async () => {
    store.getBookingByToken.mockResolvedValue(null);

    expect(await cancel("x", { by: "customer" })).toEqual({
      status: "refused",
      reason: "not_found",
    });
    expect(store.cancelBooking).not.toHaveBeenCalled();
  });

  it.each([
    ["cancelled", "already_cancelled"],
    ["completed", "completed"],
  ])("refuses a %s booking", async (status, reason) => {
    store.getBookingByToken.mockResolvedValue(future({ status }));

    expect(await cancel("t", { by: "customer" })).toEqual({
      status: "refused",
      reason,
    });
  });

  it("refuses a customer once the booked day has started", async () => {
    store.getBookingByToken.mockResolvedValue(
      makeBookingRow({ booking_date: "2026-11-03" })
    );

    expect(await cancel("t", { by: "customer" })).toEqual({
      status: "refused",
      reason: "too_late",
    });
    expect(store.cancelBooking).not.toHaveBeenCalled();
  });

  it("lets an admin cancel after the booked day started, without a late flag", async () => {
    const booking = makeBookingRow({ booking_date: "2026-11-03" });
    store.getBookingById.mockResolvedValue(booking);
    store.cancelBooking.mockResolvedValue(booking);

    const result = await cancel(booking.id, { by: "admin" });

    expect(result).toEqual({ status: "cancelled", late: false });
    expect(store.cancelBooking).toHaveBeenCalledWith(booking.id, {
      late: false,
    });
  });

  it("still refuses an admin on an already cancelled booking", async () => {
    store.getBookingById.mockResolvedValue(future({ status: "cancelled" }));

    expect(await cancel("id", { by: "admin" })).toEqual({
      status: "refused",
      reason: "already_cancelled",
    });
  });

  it("refuses when another request cancelled it first", async () => {
    store.getBookingByToken.mockResolvedValue(future());
    store.cancelBooking.mockResolvedValue(null);

    expect(await cancel("t", { by: "customer" })).toEqual({
      status: "refused",
      reason: "no_longer_active",
    });
    expect(mail.sendCancellationEmail).not.toHaveBeenCalled();
  });

  it("keeps the cancellation when one email fails and still sends the other", async () => {
    store.getBookingByToken.mockResolvedValue(future());
    store.cancelBooking.mockResolvedValue(future());
    mail.sendCancellationEmail.mockRejectedValue(new Error("down"));

    const result = await cancel("t", { by: "customer" });

    expect(result.status).toBe("cancelled");
    expect(mail.sendAdminCancellationNotification).toHaveBeenCalledOnce();
  });
});

describe("complete", () => {
  it("completes a booking on its day", async () => {
    store.getBookingById.mockResolvedValue(
      makeBookingRow({ booking_date: "2026-11-03" })
    );
    store.completeBooking.mockResolvedValue(true);

    expect(await complete("id")).toEqual({ status: "completed" });
  });

  it("refuses a booking that has not happened yet", async () => {
    store.getBookingById.mockResolvedValue(
      makeBookingRow({ booking_date: "2026-11-04" })
    );

    expect(await complete("id")).toEqual({
      status: "refused",
      reason: "too_early",
    });
    expect(store.completeBooking).not.toHaveBeenCalled();
  });

  it("refuses an unknown booking", async () => {
    store.getBookingById.mockResolvedValue(null);

    expect(await complete("id")).toEqual({
      status: "refused",
      reason: "not_found",
    });
  });

  it.each([
    ["cancelled", "already_cancelled"],
    ["completed", "completed"],
  ])("refuses a %s booking", async (status, reason) => {
    store.getBookingById.mockResolvedValue(makeBookingRow({ status }));

    expect(await complete("id")).toEqual({ status: "refused", reason });
  });

  it("refuses when the store no longer finds it active", async () => {
    store.getBookingById.mockResolvedValue(
      makeBookingRow({ booking_date: "2026-11-01" })
    );
    store.completeBooking.mockResolvedValue(false);

    expect(await complete("id")).toEqual({
      status: "refused",
      reason: "no_longer_active",
    });
  });
});

describe("remindTomorrow", () => {
  it("returns none when nothing is booked tomorrow", async () => {
    store.getTomorrowBooking.mockResolvedValue(null);

    expect(await remindTomorrow()).toBe("none");
    expect(store.claimReminder).not.toHaveBeenCalled();
  });

  it("skips when another run claimed the reminder", async () => {
    store.getTomorrowBooking.mockResolvedValue(makeBookingRow());
    store.claimReminder.mockResolvedValue(false);

    expect(await remindTomorrow()).toBe("skipped");
    expect(mail.sendReminderEmail).not.toHaveBeenCalled();
  });

  it("sends the reminder once it is claimed", async () => {
    const booking = makeBookingRow();
    store.getTomorrowBooking.mockResolvedValue(booking);
    store.claimReminder.mockResolvedValue(true);

    expect(await remindTomorrow()).toBe("sent");
    expect(mail.sendReminderEmail).toHaveBeenCalledWith(booking);
    expect(store.releaseReminder).not.toHaveBeenCalled();
  });

  it("releases the claim when the email fails so a retry can send it", async () => {
    const booking = makeBookingRow();
    store.getTomorrowBooking.mockResolvedValue(booking);
    store.claimReminder.mockResolvedValue(true);
    mail.sendReminderEmail.mockRejectedValue(new Error("down"));

    expect(await remindTomorrow()).toBe("failed");
    expect(store.releaseReminder).toHaveBeenCalledWith(booking.id);
  });

  it("still reports failed when releasing the claim also fails", async () => {
    store.getTomorrowBooking.mockResolvedValue(makeBookingRow());
    store.claimReminder.mockResolvedValue(true);
    mail.sendReminderEmail.mockRejectedValue(new Error("down"));
    store.releaseReminder.mockRejectedValue(new Error("db down"));

    expect(await remindTomorrow()).toBe("failed");
  });
});

describe("addBusyDay", () => {
  it("adds a day block with its note", async () => {
    store.createManualDayBlock.mockResolvedValue(undefined);

    expect(await addBusyDay("2026-12-01", "Holiday")).toEqual({
      status: "added",
    });
    expect(store.createManualDayBlock).toHaveBeenCalledWith(
      "2026-12-01",
      "Holiday"
    );
  });

  it("refuses a day that has active bookings", async () => {
    store.createManualDayBlock.mockRejectedValue(storeError("CF003"));

    expect(await addBusyDay("2026-12-01", null)).toEqual({
      status: "refused",
      reason: "active_bookings",
    });
  });

  it("refuses a day that is already busy", async () => {
    store.createManualDayBlock.mockRejectedValue(storeError("23505"));

    expect(await addBusyDay("2026-12-01", null)).toEqual({
      status: "refused",
      reason: "already_busy",
    });
  });

  it("rethrows unknown database errors", async () => {
    store.createManualDayBlock.mockRejectedValue(storeError("08006"));

    await expect(addBusyDay("2026-12-01", null)).rejects.toMatchObject({
      code: "08006",
    });
  });

  it("rethrows errors that are not store errors", async () => {
    store.createManualDayBlock.mockRejectedValue(new TypeError("boom"));

    await expect(addBusyDay("2026-12-01", null)).rejects.toBeInstanceOf(
      TypeError
    );
  });
});
