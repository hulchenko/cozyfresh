import { Resend } from "resend";
import { Booking } from "@/types/database";
import BookingConfirmationEmail from "@/emails/booking-confirmation";
import ReminderEmail from "@/emails/reminder";
import CancellationEmail from "@/emails/cancellation";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = "CozyFresh <noreply@cozyfresh.ca>";
const ADMIN_EMAIL = "madebycozyfresh@gmail.com";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.cozyfresh.ca";

export async function sendBookingConfirmation(booking: Booking): Promise<void> {
  const cancellationUrl = `${BASE_URL}/cancel/${booking.cancellation_token}`;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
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

export async function send24hReminder(booking: Booking): Promise<void> {
  const cancellationUrl = `${BASE_URL}/cancel/${booking.cancellation_token}`;

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: booking.customer_email,
      subject: "Reminder: Your CozyFresh Cleaning Tomorrow",
      react: ReminderEmail({
        booking,
        cancellationUrl,
      }),
    });
  } catch (error) {
    console.error("[Email] Failed to send reminder:", error);
    throw new Error("Failed to send reminder email");
  }
}

export async function sendCancellationEmail(booking: Booking): Promise<void> {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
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

export function formatBookingDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export async function sendReminderEmail(booking: Booking): Promise<void> {
  const ReminderEmail = (await import("@/emails/reminder")).default;

  const cancellationUrl = `${BASE_URL}/cancel/${booking.cancellation_token}`;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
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
      to: ADMIN_EMAIL,
      subject: `🔔 New Booking: ${booking.customer_name} - ${new Date(booking.booking_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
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
      to: ADMIN_EMAIL,
      subject: `⚠️ Booking Cancelled: ${booking.customer_name} - ${new Date(booking.booking_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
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
