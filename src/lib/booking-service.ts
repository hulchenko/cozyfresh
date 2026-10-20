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
import { addDays, businessDate } from "./booking-utils";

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

/** A database rejection, keeping the SQLSTATE so callers can tell rules apart. */
export class StoreError extends Error {
  constructor(
    message: string,
    readonly code?: string,
    readonly details?: string
  ) {
    super(message);
  }
}

function storeError(message: string, error: unknown): StoreError {
  const { code, message: detail } = (error ?? {}) as {
    code?: string;
    message?: string;
  };
  return new StoreError(message, code, detail);
}

export async function createManualDayBlock(
  bookingDate: string,
  note: string | null = null
): Promise<ManualDayBlock> {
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

  if (error?.code === "CF003") {
    const err = new Error(
      "That day already has active website booking(s). Check the Bookings tab for that date before marking it busy here."
    ) as Error & { code: string };
    err.code = "ACTIVE_BOOKINGS_EXIST";
    throw err;
  }

  if (error || !data) {
    console.error("[Booking Service] Error creating manual day block:", error);
    throw storeError("Failed to create manual day block", error);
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
    throw storeError("Failed to create booking", error);
  }

  return data;
}

/** Digits only, without a leading North American country code. */
export function phoneKey(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 11 && digits.startsWith("1")
    ? digits.slice(1)
    : digits;
}

/** How many upcoming active bookings use this email, and how many use this phone. */
export async function countUpcomingBookings(
  email: string,
  phone: string
): Promise<{ byEmail: number; byPhone: number }> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("bookings")
    .select("customer_email, customer_phone")
    .eq("status", "active")
    .gte("booking_date", businessDate());

  if (error) {
    console.error("[Booking Service] Error counting bookings:", error);
    throw new Error("Failed to count bookings");
  }

  const rows = (data ?? []) as Pick<
    Booking,
    "customer_email" | "customer_phone"
  >[];
  const emailKey = email.trim().toLowerCase();
  const wantedPhone = phoneKey(phone);
  return {
    byEmail: rows.filter(
      (r) => r.customer_email.trim().toLowerCase() === emailKey
    ).length,
    byPhone: rows.filter((r) => phoneKey(r.customer_phone) === wantedPhone)
      .length,
  };
}

/**
 * Reserve a booking's reminder before sending it. Returns false when another
 * run already took it, so a reminder is never sent twice.
 */
export async function claimReminder(id: string): Promise<boolean> {
  const { data, error } = await getServerSupabaseClient()
    .from("bookings")
    .update({ reminder_sent_at: new Date().toISOString() } as never)
    .eq("id", id)
    .eq("status", "active")
    .is("reminder_sent_at", null)
    .select("id")
    .maybeSingle();

  if (error) throw new Error("Failed to claim reminder");
  return data !== null;
}

/** Give a claimed reminder back after a failed send, so the next run retries it. */
export async function releaseReminder(id: string): Promise<void> {
  await updateBooking(id, { reminder_sent_at: null });
}

export async function markConfirmationSent(id: string): Promise<void> {
  await updateBooking(id, { confirmation_sent_at: new Date().toISOString() });
}

export async function markAdminNotified(id: string): Promise<void> {
  await updateBooking(id, { admin_notified_at: new Date().toISOString() });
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
    .maybeSingle();

  if (error) {
    console.error("[Booking Service] Error fetching booking:", error);
    return null;
  }

  return data;
}

/** Cancellation tokens are 32 URL-safe characters (nanoid). */
const TOKEN_FORMAT = /^[A-Za-z0-9_-]{32}$/;

/**
 * Get a booking by cancellation token
 */
export async function getBookingByToken(
  token: string
): Promise<Booking | null> {
  if (!TOKEN_FORMAT.test(token)) return null;

  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("cancellation_token", token)
    .maybeSingle();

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
 * Cancel an active booking. Returns null when it is no longer active (someone
 * else cancelled or completed it first), so only one caller ever wins.
 */
export async function cancelBooking(
  id: string,
  { late = false }: { late?: boolean } = {}
): Promise<Booking | null> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("bookings")
    .update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      late_cancellation: late,
    } as never)
    .eq("id", id)
    .eq("status", "active")
    .select()
    .maybeSingle();

  if (error) {
    console.error("[Booking Service] Error cancelling booking:", error);
    throw new Error("Failed to cancel booking");
  }

  return data as Booking | null;
}

/**
 * Complete an active booking. Returns null when it is no longer active, so a
 * simultaneous cancel and complete cannot both succeed.
 */
export async function completeBooking(id: string): Promise<Booking | null> {
  const supabase = getServerSupabaseClient();

  const { data, error } = await supabase
    .from("bookings")
    .update({
      status: "completed",
      completed_at: new Date().toISOString(),
    } as never)
    .eq("id", id)
    .eq("status", "active")
    .select()
    .maybeSingle();

  if (error) {
    console.error("[Booking Service] Error completing booking:", error);
    throw new Error("Failed to complete booking");
  }

  return data as Booking | null;
}

/**
 * Get bookings scheduled for tomorrow (for reminder emails)
 */
export async function getTomorrowBookings(): Promise<Booking[]> {
  const supabase = getServerSupabaseClient();

  const tomorrowDate = addDays(businessDate(), 1);

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("booking_date", tomorrowDate)
    .eq("status", "active")
    .is("reminder_sent_at", null);

  if (error) {
    console.error("[Booking Service] Error fetching tomorrow bookings:", error);
    throw new Error("Failed to fetch tomorrow bookings");
  }

  return data || [];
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
    .gte("booking_date", businessDate())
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
      .gte("booking_date", businessDate()),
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
