import { unstable_rethrow } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import {
  claimReminder,
  getTomorrowBooking,
  releaseReminder,
} from "@/lib/booking-service";
import { sendReminderEmail } from "@/lib/email-service";
import { isCronAuthorized } from "@/lib/cron-auth";

type ReminderResult = "none" | "skipped" | "sent" | "failed";

async function sendTomorrowReminder(): Promise<ReminderResult> {
  const booking = await getTomorrowBooking();
  if (!booking) return "none";

  // Another run may have taken it since we looked it up.
  if (!(await claimReminder(booking.id))) return "skipped";

  try {
    await sendReminderEmail(booking);
    return "sent";
  } catch (error) {
    console.error(`[Cron] Reminder failed for booking ${booking.id}:`, error);
    await releaseReminder(booking.id).catch((releaseError) =>
      console.error(
        `[Cron] Could not release reminder for booking ${booking.id}:`,
        releaseError
      )
    );
    return "failed";
  }
}

export async function GET(request: NextRequest) {
  try {
    if (!isCronAuthorized(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await sendTomorrowReminder();
    console.log(`[Cron] Reminder job complete: ${result}`);

    return NextResponse.json({ success: true, result });
  } catch (error) {
    unstable_rethrow(error);
    console.error("[Cron] Error running reminder job:", error);
    return NextResponse.json(
      { error: "Failed to send reminders" },
      { status: 500 }
    );
  }
}
