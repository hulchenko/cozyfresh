"use server";

import { revalidatePath } from "next/cache";
import { cancelBooking, getBookingByToken } from "@/lib/booking-service";
import {
  sendAdminCancellationNotification,
  sendCancellationEmail,
} from "@/lib/email-service";

export type CancelBookingState = { status: "idle" | "cancelled" | "error" };

export async function cancelBookingByToken(
  token: string
): Promise<CancelBookingState> {
  try {
    const booking = await getBookingByToken(token);
    if (!booking || booking.status === "cancelled") {
      return { status: "error" };
    }

    const cancelled = await cancelBooking(booking.id);
    console.log("[Cancel Action] Booking cancelled:", booking.id);

    const emails = await Promise.allSettled([
      sendCancellationEmail(cancelled),
      sendAdminCancellationNotification(cancelled),
    ]);
    for (const email of emails) {
      if (email.status === "rejected") {
        console.error("[Cancel Action] Email failed:", email.reason);
      }
    }
  } catch (error) {
    console.error("[Cancel Action] Error cancelling booking:", error);
    return { status: "error" };
  }

  revalidatePath("/admin/dashboard");
  return { status: "cancelled" };
}
