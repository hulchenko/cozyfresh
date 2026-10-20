import * as React from "react";
import { Booking } from "@/types/database";
import { formatCents, storedEstimate } from "@/lib/pricing-calculator";
import { DetailRows } from "./layout";

/** The booking's stored Estimate: subtotal, travel fee (if any), GST and total. */
export function EstimateLines({ booking }: { booking: Booking }) {
  const { subtotalCents, travelFeeCents, gstCents, totalCents } =
    storedEstimate(booking);

  const rows: [string, string][] = [["Before GST", formatCents(subtotalCents)]];
  if (travelFeeCents > 0) {
    rows.push(["Travel fee", `${formatCents(travelFeeCents)} (included)`]);
  }
  rows.push(["GST (5%)", formatCents(gstCents)]);
  rows.push(["Estimated total", formatCents(totalCents)]);

  return <DetailRows rows={rows} strongLast />;
}
