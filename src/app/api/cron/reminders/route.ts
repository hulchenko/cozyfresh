import { unstable_rethrow } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { remindTomorrow } from "@/lib/booking-lifecycle";
import { isCronAuthorized } from "@/lib/cron-auth";

export async function GET(request: NextRequest) {
  try {
    if (!isCronAuthorized(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await remindTomorrow();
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
