import { Resend } from "resend";
import { Booking } from "@/types/database";
import BookingConfirmationEmail from "@/emails/booking-confirmation";
import CancellationEmail from "@/emails/cancellation";
import { formatShortDate } from "@/lib/booking-utils";
import {
  ADMIN_EMAIL,
  FROM_EMAIL,
  uniqueEmailHeaders,
} from "@/lib/email-config";

const resend = new Resend(process.env.RESEND_API_KEY);

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.cozyfresh.ca";

export async function sendBookingConfirmation(booking: Booking): Promise<void> {
  const cancellationUrl = `${BASE_URL}/cancel/${booking.cancellation_token}`;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      to: booking.customer_email,
      subject: "Booking Confirmed - CozyFresh Cleaning",
      react: BookingConfirmationEmail({
        booking,
        cancellationUrl,
      }),
    });

    if (result.error) {
      console.error("[Email] Resend error:", result.error);
      throw new Error(`Resend error: ${JSON.stringify(result.error)}`);
    }
  } catch (error) {
    console.error("[Email] Failed to send confirmation:", error);
    throw error;
  }
}

export async function sendCancellationEmail(booking: Booking): Promise<void> {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      to: booking.customer_email,
      subject: "Booking Cancelled - CozyFresh",
      react: CancellationEmail({
        booking,
      }),
    });
  } catch (error) {
    console.error("[Email] Failed to send cancellation:", error);
    throw new Error("Failed to send cancellation email");
  }
}

export async function sendReminderEmail(booking: Booking): Promise<void> {
  const ReminderEmail = (await import("@/emails/reminder")).default;

  const cancellationUrl = `${BASE_URL}/cancel/${booking.cancellation_token}`;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      to: booking.customer_email,
      subject: "Reminder: Your CozyFresh Cleaning is Tomorrow! ✨",
      react: ReminderEmail({ booking, cancellationUrl }),
    });

    if (result.error) {
      console.error("[Email] Resend error:", result.error);
      throw new Error(`Resend error: ${JSON.stringify(result.error)}`);
    }
  } catch (error) {
    console.error("[Email] Failed to send reminder:", error);
    throw error;
  }
}

export async function sendAdminBookingNotification(
  booking: Booking
): Promise<void> {
  const AdminBookingNotification = (
    await import("@/emails/admin-booking-notification")
  ).default;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      to: ADMIN_EMAIL,
      subject: `🔔 New Booking: ${booking.customer_name} - ${formatShortDate(booking.booking_date)}`,
      react: AdminBookingNotification({ booking }),
    });

    if (result.error) {
      console.error("[Email] Resend error:", result.error);
      throw new Error(`Resend error: ${JSON.stringify(result.error)}`);
    }
  } catch (error) {
    console.error("[Email] Failed to send admin notification:", error);
    throw error;
  }
}

export async function sendAdminCancellationNotification(
  booking: Booking
): Promise<void> {
  const AdminCancellationNotification = (
    await import("@/emails/admin-cancellation-notification")
  ).default;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      to: ADMIN_EMAIL,
      subject: `⚠️ ${booking.late_cancellation ? "Late Cancellation" : "Booking Cancelled"}: ${booking.customer_name} - ${formatShortDate(booking.booking_date)}`,
      react: AdminCancellationNotification({ booking }),
    });

    if (result.error) {
      console.error("[Email] Resend error:", result.error);
      throw new Error(`Resend error: ${JSON.stringify(result.error)}`);
    }
  } catch (error) {
    console.error(
      "[Email] Failed to send admin cancellation notification:",
      error
    );
    throw error;
  }
}
