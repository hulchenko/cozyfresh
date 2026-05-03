import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createManualDayBlock,
  deleteManualDayBlock,
  getManualDayBlocksForMonth,
} from "@/lib/booking-service";

function isDuplicateBlockError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  if (!("code" in error)) return false;
  const code = (error as { code?: string }).code;
  return code === "23505";
}

function isActiveBookingsConflict(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  return (error as { code?: string }).code === "ACTIVE_BOOKINGS_EXIST";
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const year = parseInt(searchParams.get("year") || "", 10);
    const month = parseInt(searchParams.get("month") || "", 10);

    if (!year || !month || month < 1 || month > 12) {
      return NextResponse.json(
        { error: "Invalid year or month" },
        { status: 400 }
      );
    }

    const blocks = await getManualDayBlocksForMonth(year, month);
    return NextResponse.json({ blocks });
  } catch (error) {
    console.error("[Admin manual-day-blocks GET] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch manual day blocks" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const bookingDate = body.booking_date as string | undefined;
    const note = (body.note as string | undefined) ?? null;

    if (!bookingDate || !/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return NextResponse.json(
        { error: "Invalid or missing booking_date (use YYYY-MM-DD)" },
        { status: 400 }
      );
    }

    try {
      const block = await createManualDayBlock(bookingDate, note);
      return NextResponse.json({ block });
    } catch (e) {
      if (isActiveBookingsConflict(e) && e instanceof Error) {
        return NextResponse.json({ error: e.message }, { status: 400 });
      }
      if (isDuplicateBlockError(e)) {
        return NextResponse.json(
          { error: "That date is already marked as busy." },
          { status: 409 }
        );
      }
      throw e;
    }
  } catch (error) {
    console.error("[Admin manual-day-blocks POST] Error:", error);
    return NextResponse.json(
      { error: "Failed to create manual day block" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    await deleteManualDayBlock(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Admin manual-day-blocks DELETE] Error:", error);
    return NextResponse.json(
      { error: "Failed to delete manual day block" },
      { status: 500 }
    );
  }
}
