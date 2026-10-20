"use server";

import { redirect } from "next/navigation";
import { BookingSubmission } from "@/types/booking";
import { createBooking } from "@/lib/booking-creator";

type SubmitBookingResult = { error: string };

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
    return { error: "Error submitting booking. Please try again." };
  }

  redirect(`/thank-you/${token}`);
}
