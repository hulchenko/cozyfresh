import { NextRequest, NextResponse } from "next/server";
import { getTomorrowBookings } from "@/lib/booking-service";
import { sendReminderEmail } from "@/lib/email-service";

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Cron] Running reminder email job...");

    // Get bookings for tomorrow
    const bookings = await getTomorrowBookings();

    console.log(`[Cron] Found ${bookings.length} bookings for tomorrow`);

    // Send reminder emails
    const results = await Promise.allSettled(
      bookings.map(async (booking) => {
        try {
          await sendReminderEmail(booking);
          console.log(`[Cron] Sent reminder to: ${booking.customer_email}`);
          return { success: true, booking: booking.id };
        } catch (error) {
          console.error(
            `[Cron] Failed to send reminder to ${booking.customer_email}:`,
            error
          );
          return { success: false, booking: booking.id, error };
        }
      })
    );

    const successful = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    console.log(
      `[Cron] Reminder job complete: ${successful} sent, ${failed} failed`
    );

    return NextResponse.json({
      success: true,
      total: bookings.length,
      sent: successful,
      failed,
    });
  } catch (error) {
    console.error("[Cron] Error running reminder job:", error);
    return NextResponse.json(
      { error: "Failed to send reminders" },
      { status: 500 }
    );
  }
}
