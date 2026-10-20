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
import { addDays, todayInBusinessTimezone } from "./booking-utils";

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

export async function createManualDayBlock(
  bookingDate: string,
  note: string | null = null
): Promise<ManualDayBlock> {
  const availability = await getAvailability();
  if ((availability[bookingDate]?.bookings ?? 0) > 0) {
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
 * Create a new booking
 * @param booking - Booking data to insert
 * @returns Created booking object
 */
export async function createBooking(booking: BookingInsert): Promise<Booking> {
  const supabase = getServerSupabaseClient();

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
 * Get bookings scheduled for tomorrow (for reminder emails)
 */
export async function getTomorrowBookings(): Promise<Booking[]> {
  const supabase = getServerSupabaseClient();

  const tomorrowDate = addDays(todayInBusinessTimezone(), 1);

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

const MAX_BOOKINGS_PER_DAY = 2;

export type DateAvailability = Record<
  string,
  { bookings: number; blocked: boolean; full: boolean }
>;

/** Manual day blocks from today onwards, soonest first. */
export async function getManualDayBlocks(): Promise<ManualDayBlock[]> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("manual_day_blocks")
    .select("*")
    .gte("booking_date", todayInBusinessTimezone())
    .order("booking_date", { ascending: true });

  if (error) {
    console.error("[Booking Service] Error fetching manual day blocks:", error);
    throw new Error("Failed to fetch manual day blocks");
  }

  return data || [];
}

/**
 * Availability for every upcoming date that has an active booking or a
 * manual block. A date is full once it hits MAX_BOOKINGS_PER_DAY or is blocked.
 * Dates not in the map are fully open.
 */
export async function getAvailability(): Promise<DateAvailability> {
  const supabase = getServerSupabaseClient();

  const [bookings, blocks] = await Promise.all([
    supabase
      .from("bookings")
      .select("booking_date")
      .eq("status", "active")
      .gte("booking_date", todayInBusinessTimezone()),
    getManualDayBlocks(),
  ]);

  if (bookings.error) {
    console.error("[Booking Service] Error fetching bookings:", bookings.error);
    throw new Error("Failed to fetch bookings");
  }

  const availability: DateAvailability = {};
  const entry = (date: string) =>
    (availability[date] ??= { bookings: 0, blocked: false, full: false });

  for (const { booking_date } of bookings.data ?? []) {
    entry(booking_date).bookings += 1;
  }
  for (const { booking_date } of blocks) {
    entry(booking_date).blocked = true;
  }
  for (const day of Object.values(availability)) {
    day.full = day.blocked || day.bookings >= MAX_BOOKINGS_PER_DAY;
  }

  return availability;
}
