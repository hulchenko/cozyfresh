import { Resend } from 'resend';
import { Booking } from '@/types/database';
import BookingConfirmationEmail from '@/emails/booking-confirmation';
import ReminderEmail from '@/emails/reminder';
import CancellationEmail from '@/emails/cancellation';

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM_EMAIL = 'CozyFresh <noreply@cozyfresh.ca>';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.cozyfresh.ca';

/**
 * Send booking confirmation email to customer
 */
export async function sendBookingConfirmation(booking: Booking): Promise<void> {
  const cancellationUrl = `${BASE_URL}/cancel/${booking.cancellation_token}`;

  try {
    const result = await resend.emails.send({
      from: FROM_EMAIL,
      to: booking.customer_email,
      subject: 'Booking Confirmed - CozyFresh Cleaning',
      react: BookingConfirmationEmail({
        booking,
        cancellationUrl,
      }),
    });

    console.log(`[Email] ✅ Sent confirmation to ${booking.customer_email}`);
    console.log(`[Email] Resend response:`, JSON.stringify(result, null, 2));
    
    if (result.error) {
      console.error('[Email] ❌ Resend returned error:', result.error);
      throw new Error(`Resend error: ${JSON.stringify(result.error)}`);
    }
  } catch (error) {
    console.error('[Email] ❌ Failed to send confirmation:', error);
    throw error;
  }
}

/**
 * Send 24-hour reminder email to customer
 */
export async function send24hReminder(booking: Booking): Promise<void> {
  const cancellationUrl = `${BASE_URL}/cancel/${booking.cancellation_token}`;

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: booking.customer_email,
      subject: 'Reminder: Your CozyFresh Cleaning Tomorrow',
      react: ReminderEmail({
        booking,
        cancellationUrl,
      }),
    });

    console.log(`[Email] Sent reminder to ${booking.customer_email}`);
  } catch (error) {
    console.error('[Email] Failed to send reminder:', error);
    throw new Error('Failed to send reminder email');
  }
}

/**
 * Send cancellation confirmation email to customer
 */
export async function sendCancellationEmail(booking: Booking): Promise<void> {
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: booking.customer_email,
      subject: 'Booking Cancelled - CozyFresh',
      react: CancellationEmail({
        booking,
      }),
    });

    console.log(`[Email] Sent cancellation to ${booking.customer_email}`);
  } catch (error) {
    console.error('[Email] Failed to send cancellation:', error);
    throw new Error('Failed to send cancellation email');
  }
}

/**
 * Format date for email display
 */
export function formatBookingDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

