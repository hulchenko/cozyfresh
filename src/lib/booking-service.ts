import { getServerSupabaseClient } from "./supabase-client";
import {
  Booking,
  BookingInsert,
  BookingUpdate,
  BookingStatus,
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

/**
 * Check how many slots are available for a given date
 * @param date - ISO date string (YYYY-MM-DD)
 * @returns Number of available slots (0-2)
 */
export async function getAvailableSlots(date: string): Promise<number> {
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
export async function updateBooking(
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
 * Get bookings that need reminders (tomorrow's active bookings that haven't been reminded)
 */
export async function getBookingsNeedingReminders(): Promise<Booking[]> {
  const supabase = getServerSupabaseClient();

  // Calculate tomorrow's date in Calgary timezone
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDate = tomorrow.toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("booking_date", tomorrowDate)
    .eq("status", "active")
    .is("reminder_sent_at", null);

  if (error) {
    console.error("[Booking Service] Error fetching reminders:", error);
    throw new Error("Failed to fetch reminders");
  }

  return data || [];
}

/**
 * Mark reminder as sent
 */
export async function markReminderSent(id: string): Promise<void> {
  await updateBooking(id, {
    reminder_sent_at: new Date().toISOString(),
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
 * Get available dates for a month
 * @param year - Year (e.g., 2025)
 * @param month - Month (1-12)
 * @returns Object with available and fully booked dates
 */
export async function getMonthAvailability(
  year: number,
  month: number
): Promise<{
  availableDates: string[];
  fullyBookedDates: string[];
}> {
  const supabase = getServerSupabaseClient();

  // Get first and last day of month
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  const startDate = firstDay.toISOString().split("T")[0];
  const endDate = lastDay.toISOString().split("T")[0];

  // Query all active bookings for the month
  const { data, error } = (await supabase
    .from("bookings")
    .select("booking_date")
    .gte("booking_date", startDate)
    .lte("booking_date", endDate)
    .eq("status", "active")) as {
    data: Array<{ booking_date: string }> | null;
    error: Error | null;
  };

  if (error) {
    console.error(
      "[Booking Service] Error fetching month availability:",
      error
    );
    throw new Error("Failed to fetch availability");
  }

  // Count bookings per date
  const bookingCounts = new Map<string, number>();
  data?.forEach((booking) => {
    const count = bookingCounts.get(booking.booking_date) || 0;
    bookingCounts.set(booking.booking_date, count + 1);
  });

  // Categorize dates
  const availableDates: string[] = [];
  const fullyBookedDates: string[] = [];

  bookingCounts.forEach((count, date) => {
    if (count >= 2) {
      fullyBookedDates.push(date);
    } else {
      availableDates.push(date);
    }
  });

  return { availableDates, fullyBookedDates };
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
