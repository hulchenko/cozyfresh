"use server";

import { revalidatePath } from "next/cache";
import { auth, signIn, signOut } from "@/lib/auth";
import { AuthError } from "next-auth";
import {
  cancelBooking,
  completeBooking,
  createManualDayBlock,
  deleteManualDayBlock,
  getBookingById,
} from "@/lib/booking-service";
import { businessDate } from "@/lib/booking-utils";
import {
  sendAdminCancellationNotification,
  sendCancellationEmail,
} from "@/lib/email-service";
import { LIMITS } from "@/lib/validation";

type AdminActionResult = { error?: string };

const UNAUTHORIZED: AdminActionResult = { error: "Unauthorized" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INVALID_ID: AdminActionResult = { error: "Invalid booking id" };

async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return !!session?.user;
}

function errorCode(error: unknown): string | undefined {
  return error && typeof error === "object"
    ? (error as { code?: string }).code
    : undefined;
}

function isSunday(date: string): boolean {
  return new Date(`${date}T00:00:00Z`).getUTCDay() === 0;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export async function loginAdmin(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await signIn("credentials", {
      username: formData.get("username"),
      password: formData.get("password"),
      redirectTo: "/admin/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid username or password" };
    }
    // signIn signals success by throwing a redirect
    throw error;
  }
  return {};
}

export async function logoutAdmin() {
  await signOut({ redirectTo: "/" });
}

export async function completeBookingAction(
  id: string
): Promise<AdminActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;
  if (!UUID.test(id)) return INVALID_ID;
  try {
    const existing = await getBookingById(id);
    if (!existing) return { error: "Booking not found" };
    if (existing.status !== "active") {
      return { error: `Booking is already ${existing.status}` };
    }
    if (businessDate() < existing.booking_date) {
      return { error: "A booking can be completed on or after its date." };
    }

    const completed = await completeBooking(id);
    if (!completed) return { error: "Booking is no longer active" };
  } catch (error) {
    console.error("[Admin Action] Error completing booking:", id, error);
    return { error: "Failed to complete booking" };
  }
  revalidatePath("/admin/dashboard");
  return {};
}

export async function cancelBookingAction(
  id: string
): Promise<AdminActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;
  if (!UUID.test(id)) return INVALID_ID;
  try {
    const existing = await getBookingById(id);
    if (!existing) return { error: "Booking not found" };
    if (existing.status !== "active") {
      return { error: `Booking is already ${existing.status}` };
    }

    const booking = await cancelBooking(id);
    if (!booking) return { error: "Booking is no longer active" };
    const emails = await Promise.allSettled([
      sendCancellationEmail(booking),
      sendAdminCancellationNotification(booking),
    ]);
    for (const email of emails) {
      if (email.status === "rejected") {
        console.error("[Admin Action] Email failed:", email.reason);
      }
    }
  } catch (error) {
    console.error("[Admin Action] Error cancelling booking:", id, error);
    return { error: "Failed to cancel booking" };
  }
  revalidatePath("/admin/dashboard");
  return {};
}

export async function addManualBlockAction(
  bookingDate: string,
  note: string | null
): Promise<AdminActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;
  if (!isCalendarDate(bookingDate)) {
    return { error: "Invalid or missing booking_date (use YYYY-MM-DD)" };
  }
  if (bookingDate < businessDate()) {
    return { error: "That date has already passed." };
  }
  if (isSunday(bookingDate)) {
    return { error: "Sundays are already closed for online bookings." };
  }
  if (note && note.length > LIMITS.note) {
    return { error: `Keep the note under ${LIMITS.note} characters.` };
  }
  try {
    await createManualDayBlock(bookingDate, note);
  } catch (error) {
    const code = errorCode(error);
    if (code === "ACTIVE_BOOKINGS_EXIST" && error instanceof Error) {
      return { error: error.message };
    }
    if (code === "23505") {
      return { error: "That date is already marked as busy." };
    }
    console.error("[Admin Action] Error creating day block:", error);
    return { error: "Could not add busy day." };
  }
  revalidatePath("/admin/dashboard");
  revalidatePath("/book-service");
  return {};
}

export async function removeManualBlockAction(
  id: string
): Promise<AdminActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;
  if (!UUID.test(id)) return { error: "Invalid busy day id" };
  try {
    await deleteManualDayBlock(id);
  } catch (error) {
    console.error("[Admin Action] Error deleting day block:", error);
    return { error: "Failed to delete manual day block" };
  }
  revalidatePath("/admin/dashboard");
  revalidatePath("/book-service");
  return {};
}
