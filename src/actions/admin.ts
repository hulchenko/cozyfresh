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
import {
  sendAdminCancellationNotification,
  sendCancellationEmail,
} from "@/lib/email-service";

type AdminActionResult = { error?: string };

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
}

function errorCode(error: unknown): string | undefined {
  return error && typeof error === "object"
    ? (error as { code?: string }).code
    : undefined;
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
  await requireAdmin();
  try {
    await completeBooking(id);
  } catch (error) {
    console.error("[Admin Action] Error completing booking:", error);
    return { error: "Failed to complete booking" };
  }
  revalidatePath("/admin/dashboard");
  return {};
}

export async function cancelBookingAction(
  id: string
): Promise<AdminActionResult> {
  await requireAdmin();
  try {
    const existing = await getBookingById(id);
    if (!existing) return { error: "Booking not found" };
    if (existing.status === "cancelled") {
      return { error: "Booking is already cancelled" };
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
    console.error("[Admin Action] Error cancelling booking:", error);
    return { error: "Failed to cancel booking" };
  }
  revalidatePath("/admin/dashboard");
  return {};
}

export async function addManualBlockAction(
  bookingDate: string,
  note: string | null
): Promise<AdminActionResult> {
  await requireAdmin();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
    return { error: "Invalid or missing booking_date (use YYYY-MM-DD)" };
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
  await requireAdmin();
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
