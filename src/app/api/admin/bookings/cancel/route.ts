import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cancelBooking, getBookingById } from "@/lib/booking-service";
import { sendCancellationEmail } from "@/lib/email-service";

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: "Booking ID is required" },
        { status: 400 }
      );
    }

    // Get booking first to check status
    const existingBooking = await getBookingById(id);

    if (!existingBooking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (existingBooking.status === "cancelled") {
      return NextResponse.json(
        { error: "Booking is already cancelled" },
        { status: 400 }
      );
    }

    const booking = await cancelBooking(id);

    console.log("[Admin API] Booking cancelled by admin:", id);

    // Send cancellation email to customer
    try {
      await sendCancellationEmail(booking);
      console.log(
        "[Admin API] Cancellation email sent to:",
        booking.customer_email
      );
    } catch (error) {
      console.error("[Admin API] Failed to send cancellation email:", error);
      // Don't fail the cancellation if email fails
    }

    // Send admin notification
    try {
      const { sendAdminCancellationNotification } = await import(
        "@/lib/email-service"
      );
      await sendAdminCancellationNotification(booking);
      console.log("[Admin API] Admin cancellation notification sent");
    } catch (error) {
      console.error("[Admin API] Failed to send admin notification:", error);
      // Don't fail the cancellation if email fails
    }

    return NextResponse.json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("[Admin API] Error cancelling booking:", error);
    return NextResponse.json(
      { error: "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
