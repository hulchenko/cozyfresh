"use server";

import { after } from "next/server";
import { BookingSubmission } from "@/types/booking";
import { createBooking } from "@/lib/booking-creator";
import { sendLeadEvent } from "@/lib/meta-capi";

type SubmitBookingResult = { token: string } | { error: string };

export async function submitBooking(
  submission: BookingSubmission
): Promise<SubmitBookingResult> {
  let token: string;
  try {
    const result = await createBooking(submission);
    if (!result.success) {
      console.error("[Booking Action] Rejected:", result);
      return { error: result.error };
    }
    token = result.booking.cancellation_token;
  } catch (error) {
    console.error("[Booking Action] Error creating booking:", error);
    return { error: "We could not send your booking. Please try again." };
  }

  after(() =>
    sendLeadEvent({
      eventId: token,
      email: submission.email,
      phone: submission.phone,
    })
  );
  return { token };
}
