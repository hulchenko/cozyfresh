import { unstable_rethrow } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import {
  claimReminder,
  getTomorrowBookings,
  releaseReminder,
} from "@/lib/booking-service";
import { sendReminderEmail } from "@/lib/email-service";
import { isCronAuthorized } from "@/lib/cron-auth";

export async function GET(request: NextRequest) {
  try {
    if (!isCronAuthorized(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[Cron] Running reminder email job...");

    const bookings = await getTomorrowBookings();
    console.log(`[Cron] Found ${bookings.length} bookings for tomorrow`);

    const results = await Promise.all(
      bookings.map(async (booking) => {
        // Another run may have taken this one since we listed it.
        if (!(await claimReminder(booking.id))) return "skipped" as const;
        try {
          await sendReminderEmail(booking);
          return "sent" as const;
        } catch (error) {
          console.error(
            `[Cron] Reminder failed for booking ${booking.id}:`,
            error
          );
          await releaseReminder(booking.id).catch((releaseError) =>
            console.error(
              `[Cron] Could not release reminder for booking ${booking.id}:`,
              releaseError
            )
          );
          return "failed" as const;
        }
      })
    );

    const sent = results.filter((r) => r === "sent").length;
    const failed = results.filter((r) => r === "failed").length;
    console.log(`[Cron] Reminder job complete: ${sent} sent, ${failed} failed`);

    return NextResponse.json({
      success: true,
      total: bookings.length,
      sent,
      failed,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error("[Cron] Error running reminder job:", error);
    return NextResponse.json(
      { error: "Failed to send reminders" },
      { status: 500 }
    );
  }
}
