import { getServerSupabaseClient } from "./supabase-client";
import {
  Booking,
  BookingInsert,
  BookingUpdate,
  BookingStatus,
  ManualDayBlock,
  ManualDayBlockInsert,
} from "@/types/database";
import { nanoid } from "nanoid";

/**
 * Service layer for booking operations
 * Provides high-level methods for working with bookings
 */

/**
 * Generate a unique cancellation token
 */
export function generateCancellationToken(): string {
  return nanoid(32); // 32-character unique token
}

export async function isBookingDateManuallyBlocked(
  date: string
): Promise<boolean> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("manual_day_blocks")
    .select("id")
    .eq("booking_date", date)
    .maybeSingle();

  if (error) {
    console.error("[Booking Service] Error checking manual day block:", error);
    throw new Error("Failed to check manual day block");
  }

  return !!data;
}

/**
 * Manual whole-day blocks for a calendar month (same date range as getBookingsForMonth)
 */
export async function getManualDayBlocksForMonth(
  year: number,
  month: number
): Promise<ManualDayBlock[]> {
  const supabase = getServerSupabaseClient();

  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const startDate = firstDay.toISOString().split("T")[0];
  const endDate = lastDay.toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("manual_day_blocks")
    .select("*")
    .gte("booking_date", startDate)
    .lte("booking_date", endDate)
    .order("booking_date", { ascending: true });

  if (error) {
    console.error(
      "[Booking Service] Error fetching manual day blocks for month:",
      error
    );
    throw new Error("Failed to fetch manual day blocks");
  }

  return data || [];
}

/** Count active (upcoming) website bookings on a calendar date */
export async function countActiveBookingsOnDate(date: string): Promise<number> {
  const supabase = getServerSupabaseClient();

  const { count, error } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("booking_date", date)
    .eq("status", "active");

  if (error) {
    console.error(
      "[Booking Service] Error counting active bookings on date:",
      error
    );
    throw new Error("Failed to check existing bookings");
  }

  return count ?? 0;
}

export async function createManualDayBlock(
  bookingDate: string,
  note: string | null = null
): Promise<ManualDayBlock> {
  const activeCount = await countActiveBookingsOnDate(bookingDate);
  if (activeCount > 0) {
    const err = new Error(
      "That day already has active website booking(s). Check the Bookings tab for that date before marking it busy here."
    ) as Error & { code: string };
    err.code = "ACTIVE_BOOKINGS_EXIST";
    throw err;
  }

  const supabase = getServerSupabaseClient();

  const insert: ManualDayBlockInsert = {
    booking_date: bookingDate,
    note: note?.trim() || null,
  };

  const { data, error } = await supabase
    .from("manual_day_blocks")
    .insert(insert as never)
    .select()
    .single();

  if (error || !data) {
    console.error("[Booking Service] Error creating manual day block:", error);
    const err = new Error("Failed to create manual day block") as Error & {
      code?: string;
    };
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      typeof (error as { code: unknown }).code === "string"
    ) {
      err.code = (error as { code: string }).code;
    }
    throw err;
  }

  return data as ManualDayBlock;
}

export async function deleteManualDayBlock(id: string): Promise<void> {
  const supabase = getServerSupabaseClient();

  const { error } = await supabase
    .from("manual_day_blocks")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("[Booking Service] Error deleting manual day block:", error);
    throw new Error("Failed to delete manual day block");
  }
}

/**
 * Check how many slots are available for a given date
 * @param date - ISO date string (YYYY-MM-DD)
 * @returns Number of available slots (0-2)
 */
async function getAvailableSlots(date: string): Promise<number> {
  if (await isBookingDateManuallyBlocked(date)) {
    return 0;
  }

  const supabase = getServerSupabaseClient();

  const { count, error } = await supabase
    .from("bookings")
    .select("*", { count: "exact", head: true })
    .eq("booking_date", date)
    .eq("status", "active");

  if (error) {
    console.error("[Booking Service] Error checking availability:", error);
    throw new Error("Failed to check availability");
  }

  const bookedSlots = count || 0;
  const maxSlots = 2;

  return Math.max(0, maxSlots - bookedSlots);
}

/**
 * Check if a date is fully booked
 * @param date - ISO date string (YYYY-MM-DD)
 * @returns true if no slots available, false otherwise
 */
export async function isDateFullyBooked(date: string): Promise<boolean> {
  const availableSlots = await getAvailableSlots(date);
  return availableSlots === 0;
}

/**
 * Create a new booking
 * @param booking - Booking data to insert
 * @returns Created booking object
 */
export async function createBooking(booking: BookingInsert): Promise<Booking> {
  const supabase = getServerSupabaseClient();

  // Check availability first
  const availableSlots = await getAvailableSlots(booking.booking_date);
  if (availableSlots === 0) {
    throw new Error("No available slots for this date");
  }

  const { data, error } = (await supabase
    .from("bookings")
    .insert(booking as never)
    .select()
    .single()) as { data: Booking | null; error: Error | null };

  if (error || !data) {
    console.error("[Booking Service] Error creating booking:", error);
    throw new Error("Failed to create booking");
  }

  return data;
}

/**
 * Get a booking by ID
 */
export async function getBookingById(id: string): Promise<Booking | null> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("[Booking Service] Error fetching booking:", error);
    return null;
  }

  return data;
}

/**
 * Get a booking by cancellation token
 */
export async function getBookingByToken(
  token: string
): Promise<Booking | null> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("cancellation_token", token)
    .single();

  if (error) {
    console.error("[Booking Service] Error fetching booking by token:", error);
    return null;
  }

  return data;
}

/**
 * Get all bookings with a specific status
 */
export async function getBookingsByStatus(
  status: BookingStatus
): Promise<Booking[]> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("status", status)
    .order("booking_date", { ascending: status === "active" })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[Booking Service] Error fetching bookings:", error);
    throw new Error("Failed to fetch bookings");
  }

  return data || [];
}

/**
 * Update a booking
 */
async function updateBooking(
  id: string,
  updates: BookingUpdate
): Promise<Booking> {
  const supabase = getServerSupabaseClient();

  const { data, error } = (await supabase
    .from("bookings")
    .update(updates as never)
    .eq("id", id)
    .select()
    .single()) as { data: Booking | null; error: Error | null };

  if (error || !data) {
    console.error("[Booking Service] Error updating booking:", error);
    throw new Error("Failed to update booking");
  }

  return data;
}

/**
 * Cancel a booking
 */
export async function cancelBooking(id: string): Promise<Booking> {
  return updateBooking(id, {
    status: "cancelled",
    cancelled_at: new Date().toISOString(),
  });
}

/**
 * Complete a booking
 */
export async function completeBooking(id: string): Promise<Booking> {
  return updateBooking(id, {
    status: "completed",
    completed_at: new Date().toISOString(),
  });
}

/**
 * Get all bookings for a specific month
 * @param year - Year (e.g., 2025)
 * @param month - Month (1-12)
 * @returns Array of bookings for the month
 */
export async function getBookingsForMonth(
  year: number,
  month: number
): Promise<Booking[]> {
  const supabase = getServerSupabaseClient();

  // Get first and last day of month
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  const startDate = firstDay.toISOString().split("T")[0];
  const endDate = lastDay.toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .gte("booking_date", startDate)
    .lte("booking_date", endDate)
    .eq("status", "active");

  if (error) {
    console.error(
      "[Booking Service] Error fetching bookings for month:",
      error
    );
    throw new Error("Failed to fetch bookings");
  }

  return data || [];
}

/**
 * Get bookings scheduled for tomorrow (for reminder emails)
 */
export async function getTomorrowBookings(): Promise<Booking[]> {
  const supabase = getServerSupabaseClient();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDate = tomorrow.toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("booking_date", tomorrowDate)
    .eq("status", "active");

  if (error) {
    console.error("[Booking Service] Error fetching tomorrow bookings:", error);
    throw new Error("Failed to fetch tomorrow bookings");
  }

  return data || [];
}

/**
 * Update booking with Square invoice ID and invoice number
 */
export async function updateBookingSquareInvoice(
  bookingId: string,
  invoiceId: string,
  invoiceNumber: string | null = null
): Promise<void> {
  await updateBooking(bookingId, {
    square_invoice_id: invoiceId,
    square_invoice_number: invoiceNumber,
  });
}

/**
 * Delete a booking by ID
 */
export async function deleteBooking(bookingId: string): Promise<void> {
  const supabase = getServerSupabaseClient();

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId);

  if (error) {
    console.error("[Booking Service] Error deleting booking:", error);
    throw new Error("Failed to delete booking");
  }
}
