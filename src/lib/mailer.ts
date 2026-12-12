import { Resend } from "resend";
import type { ReactElement } from "react";
import type { Booking } from "@/types/database";
import BookingConfirmationEmail from "@/emails/booking-confirmation";
import CancellationEmail from "@/emails/cancellation";
import ReminderEmail from "@/emails/reminder";
import AdminBookingNotification from "@/emails/admin-booking-notification";
import AdminCancellationNotification from "@/emails/admin-cancellation-notification";
import AdminContactNotification from "@/emails/admin-contact-notification";
import ContactConfirmationEmail from "@/emails/contact-confirmation";
import { formatDate } from "@/lib/business-calendar";
import {
  ADMIN_EMAIL,
  FROM_EMAIL,
  uniqueEmailHeaders,
} from "@/lib/email-config";

const resend = new Resend(process.env.RESEND_API_KEY);

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.cozyfresh.ca";

type Email = {
  to: string;
  subject: string;
  react: ReactElement;
  replyTo?: string;
};

/** Resend reports most failures in `error` instead of throwing, so this throws for callers. */
async function send(label: string, email: Email): Promise<void> {
  try {
    const { error } = await resend.emails.send({
      from: FROM_EMAIL,
      headers: uniqueEmailHeaders(),
      ...email,
    });
    if (error) throw new Error(`Resend error: ${JSON.stringify(error)}`);
  } catch (error) {
    console.error(`[Email] Failed to send ${label}:`, error);
    throw error;
  }
}

const cancelLinkFor = (booking: Booking) =>
  `${BASE_URL}/cancel/${booking.cancellation_token}`;

const shortDate = (booking: Booking) =>
  formatDate(booking.booking_date, "short");

export const sendBookingConfirmation = (booking: Booking) =>
  send("booking confirmation", {
    to: booking.customer_email,
    subject: "Your CozyFresh booking is confirmed",
    react: BookingConfirmationEmail({
      booking,
      cancellationUrl: cancelLinkFor(booking),
    }),
  });

export const sendCancellationEmail = (booking: Booking) =>
  send("cancellation", {
    to: booking.customer_email,
    subject: "Your CozyFresh booking is cancelled",
    react: CancellationEmail({ booking }),
  });

export const sendReminderEmail = (booking: Booking) =>
  send("reminder", {
    to: booking.customer_email,
    subject: "Your CozyFresh cleaning is tomorrow",
    react: ReminderEmail({
      booking,
      cancellationUrl: cancelLinkFor(booking),
    }),
  });

export const sendAdminBookingNotification = (booking: Booking) =>
  send("admin booking notification", {
    to: ADMIN_EMAIL,
    subject: `🔔 New Booking: ${booking.customer_name} - ${shortDate(booking)}`,
    react: AdminBookingNotification({ booking }),
  });

export const sendAdminCancellationNotification = (booking: Booking) =>
  send("admin cancellation notification", {
    to: ADMIN_EMAIL,
    subject: `⚠️ ${booking.late_cancellation ? "Late Cancellation" : "Booking Cancelled"}: ${booking.customer_name} - ${shortDate(booking)}`,
    react: AdminCancellationNotification({ booking }),
  });

type ContactMessage = {
  name: string;
  email: string;
  phone?: string;
  message: string;
};

export const sendAdminContactNotification = (contact: ContactMessage) =>
  send("contact notification", {
    to: ADMIN_EMAIL,
    replyTo: contact.email,
    subject: `New message from ${contact.name.replace(/\s+/g, " ").trim()}`,
    react: AdminContactNotification(contact),
  });

export const sendContactConfirmation = ({
  name,
  email,
}: Pick<ContactMessage, "name" | "email">) =>
  send("contact confirmation", {
    to: email,
    subject: "We've received your message - CozyFresh",
    react: ContactConfirmationEmail({ name }),
  });
