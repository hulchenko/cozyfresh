import { NextRequest, NextResponse } from "next/server";
import { getBookingsForMonth } from "@/lib/booking-service";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get("year") || "");
    const month = parseInt(searchParams.get("month") || "");

    if (!year || !month || month < 1 || month > 12) {
      return NextResponse.json(
        { error: "Invalid year or month" },
        { status: 400 }
      );
    }

    // Get all bookings for the month
    const bookings = await getBookingsForMonth(year, month);

    // Build availability map: { "2025-11-15": { bookings: 2, available: false }, ... }
    const availability: Record<
      string,
      { bookings: number; available: boolean }
    > = {};

    bookings.forEach((booking) => {
      const dateStr = booking.booking_date;
      if (!availability[dateStr]) {
        availability[dateStr] = { bookings: 0, available: true };
      }
      availability[dateStr].bookings += 1;
      // Mark as unavailable if 2 or more bookings
      if (availability[dateStr].bookings >= 2) {
        availability[dateStr].available = false;
      }
    });

    return NextResponse.json({ availability });
  } catch (error) {
    console.error("[Availability API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    );
  }
}
