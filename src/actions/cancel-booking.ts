"use server";

import { cancelBooking, getBookingByToken } from "@/lib/booking-service";
import { getCancelability } from "@/lib/cancellation";
import {
  sendAdminCancellationNotification,
  sendCancellationEmail,
} from "@/lib/email-service";

export type CancelFailure =
  | "not_found"
  | "already_cancelled"
  | "completed"
  | "too_late"
  | "failed";

export type CancelBookingState =
  | { status: "idle" }
  | { status: "cancelled"; late: boolean }
  | { status: "error"; reason: CancelFailure };

export async function cancelBookingByToken(
  token: string
): Promise<CancelBookingState> {
  try {
    const booking = await getBookingByToken(token);
    const cancelability = getCancelability(booking);
    if (cancelability.kind !== "ok" || !booking) {
      return {
        status: "error",
        reason: cancelability.kind === "ok" ? "failed" : cancelability.kind,
      };
    }

    const cancelled = await cancelBooking(booking.id, {
      late: cancelability.late,
    });
    if (!cancelled) return { status: "error", reason: "already_cancelled" };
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

    // No revalidatePath here: it would re-render this page as "Already
    // cancelled" and replace the confirmation the customer is looking at. The
    // admin dashboard is rendered fresh on every request.
    return { status: "cancelled", late: cancelability.late };
  } catch (error) {
    console.error("[Cancel Action] Error cancelling booking:", error);
    return { status: "error", reason: "failed" };
  }
}
