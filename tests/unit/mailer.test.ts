import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  sendAdminBookingNotification,
  sendAdminCancellationNotification,
  sendAdminContactNotification,
  sendBookingConfirmation,
  sendCancellationEmail,
  sendContactConfirmation,
  sendReminderEmail,
} from "@/lib/mailer";
import { ADMIN_EMAIL, FROM_EMAIL } from "@/lib/email-config";
import {
  failAll,
  resetEmails,
  sentEmails,
  throwFor,
} from "../setup/fake-resend";
import { makeBookingRow } from "../helpers/fixtures";

const booking = makeBookingRow({
  customer_name: "Anna Smith",
  customer_email: "anna@example.com",
  booking_date: "2026-11-05",
});

beforeEach(() => {
  resetEmails();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("customer emails", () => {
  it("sends the confirmation to the customer from the business address", async () => {
    await sendBookingConfirmation(booking);

    expect(sentEmails).toHaveLength(1);
    expect(sentEmails[0]).toMatchObject({
      from: FROM_EMAIL,
      to: "anna@example.com",
      subject: "Your CozyFresh booking is confirmed",
    });
  });

  it("sends the cancellation notice to the customer", async () => {
    await sendCancellationEmail(booking);

    expect(sentEmails[0]).toMatchObject({
      to: "anna@example.com",
      subject: "Your CozyFresh booking is cancelled",
    });
  });

  it("sends the reminder to the customer", async () => {
    await sendReminderEmail(booking);

    expect(sentEmails[0]).toMatchObject({
      to: "anna@example.com",
      subject: "Your CozyFresh cleaning is tomorrow",
    });
  });

  it("sends the contact confirmation to the sender", async () => {
    await sendContactConfirmation({ name: "Ben", email: "ben@example.com" });

    expect(sentEmails[0]).toMatchObject({
      to: "ben@example.com",
      subject: "We've received your message - CozyFresh",
    });
  });
});

describe("admin emails", () => {
  it("names the customer and the day in the new booking subject", async () => {
    await sendAdminBookingNotification(booking);

    expect(sentEmails[0].to).toBe(ADMIN_EMAIL);
    expect(sentEmails[0].subject).toMatch(/^🔔 New Booking: Anna Smith - /);
  });

  it("labels an ordinary cancellation", async () => {
    await sendAdminCancellationNotification(booking);

    expect(sentEmails[0].subject).toMatch(
      /^⚠️ Booking Cancelled: Anna Smith - /
    );
  });

  it("labels a late cancellation", async () => {
    await sendAdminCancellationNotification({
      ...booking,
      late_cancellation: true,
    });

    expect(sentEmails[0].subject).toMatch(
      /^⚠️ Late Cancellation: Anna Smith - /
    );
  });

  it("replies to the sender and collapses whitespace in the contact subject", async () => {
    await sendAdminContactNotification({
      name: "  Ben \n  Jones  ",
      email: "ben@example.com",
      message: "Hello",
    });

    expect(sentEmails[0]).toMatchObject({
      to: ADMIN_EMAIL,
      replyTo: "ben@example.com",
      subject: "New message from Ben Jones",
    });
  });
});

describe("failures", () => {
  it("throws when Resend reports an error in its result", async () => {
    failAll();

    await expect(sendBookingConfirmation(booking)).rejects.toThrow(
      /Resend error/
    );
    expect(sentEmails).toHaveLength(0);
    expect(console.error).toHaveBeenCalledWith(
      "[Email] Failed to send booking confirmation:",
      expect.any(Error)
    );
  });

  it("rethrows a network error from Resend", async () => {
    throwFor("anna@example.com");

    await expect(sendReminderEmail(booking)).rejects.toThrow(
      "Fake Resend network error"
    );
  });
});
