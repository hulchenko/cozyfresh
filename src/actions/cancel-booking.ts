"use server";

import { cancel } from "@/lib/booking-lifecycle";

export type CancelFailure =
  "not_found" | "already_cancelled" | "completed" | "too_late" | "failed";

export type CancelBookingState =
  | { status: "idle" }
  | { status: "cancelled"; late: boolean }
  | { status: "error"; reason: CancelFailure };

export async function cancelBookingByToken(
  token: string
): Promise<CancelBookingState> {
  try {
    const result = await cancel(token, { by: "customer" });
    if (result.status === "refused") {
      return {
        status: "error",
        reason:
          result.reason === "no_longer_active"
            ? "already_cancelled"
            : result.reason,
      };
    }

    // No revalidatePath here: it would re-render this page as "Already
    // cancelled" and replace the confirmation the customer is looking at. The
    // admin dashboard is rendered fresh on every request.
    return { status: "cancelled", late: result.late };
  } catch (error) {
    console.error("[Cancel Action] Error cancelling booking:", error);
    return { status: "error", reason: "failed" };
  }
}
