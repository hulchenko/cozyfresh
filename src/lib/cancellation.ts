import type { Booking } from "@/types/database";
import { businessDayStart } from "@/lib/business-calendar";

export type Cancelability =
  | { kind: "ok"; late: boolean }
  | { kind: "too_late" }
  | { kind: "already_cancelled" }
  | { kind: "completed" }
  | { kind: "not_found" };

const LATE_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * Whether a customer can cancel online with their link. Allowed until the
 * booked day starts; under 24 hours before that it counts as late.
 */
export function getCancelability(
  booking: Pick<Booking, "status" | "booking_date"> | null,
  now = new Date()
): Cancelability {
  if (!booking) return { kind: "not_found" };
  if (booking.status === "cancelled") return { kind: "already_cancelled" };
  if (booking.status === "completed") return { kind: "completed" };

  const msUntilStart =
    businessDayStart(booking.booking_date).getTime() - now.getTime();
  if (msUntilStart <= 0) return { kind: "too_late" };
  return { kind: "ok", late: msUntilStart < LATE_WINDOW_MS };
}
