import { NextRequest, NextResponse } from "next/server";
import { BookingFormData } from "@/types/booking";
import { createBooking, BookingResult } from "@/lib/booking-creator";

function toResponse(result: BookingResult) {
  if (!result.success) {
    return NextResponse.json(
      {
        error: result.error,
        ...(result.details ? { details: result.details } : {}),
      },
      { status: result.status }
    );
  }

  return NextResponse.json({
    success: true,
    booking: {
      id: result.booking.id,
      date: result.booking.booking_date,
      cancellationToken: result.booking.cancellation_token,
    },
    estimatedTotal: result.estimatedTotal,
    billableHours: result.billableHours,
  });
}

export async function POST(request: NextRequest) {
  try {
    const formData: BookingFormData = await request.json();
    const result = await createBooking(formData);
    return toResponse(result);
  } catch (error) {
    console.error("[Booking API] Error creating booking:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create booking",
      },
      { status: 500 }
    );
  }
}
