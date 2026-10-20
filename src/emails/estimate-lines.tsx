import { Text } from "@react-email/components";
import * as React from "react";
import { Booking } from "@/types/database";
import { formatCents, storedEstimate } from "@/lib/pricing-calculator";

const row: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "22px",
  margin: "2px 0",
};

/** The booking's stored Estimate: subtotal, travel fee (if any), GST and total. */
export function EstimateLines({ booking }: { booking: Booking }) {
  const { subtotalCents, travelFeeCents, gstCents, totalCents } =
    storedEstimate(booking);

  return (
    <>
      <Text style={row}>
        <strong>Estimate before GST:</strong> {formatCents(subtotalCents)}
      </Text>
      {travelFeeCents > 0 && (
        <Text style={row}>
          Includes {formatCents(travelFeeCents)} travel fee
        </Text>
      )}
      <Text style={row}>GST (5%): {formatCents(gstCents)}</Text>
      <Text style={row}>
        <strong>Estimated total:</strong> {formatCents(totalCents)}
      </Text>
    </>
  );
}
