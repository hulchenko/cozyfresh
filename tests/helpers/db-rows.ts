import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { getTestDb } from "../setup/db";

export type Row = Record<string, unknown>;

export const anonDb = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

let counter = 0;

/** A complete, valid booking row; each call gets a unique token and email. */
export function bookingRow(overrides: Row = {}): Row {
  counter += 1;
  return {
    booking_date: "2026-11-05",
    status: "active",
    cancellation_token: randomBytes(16).toString("hex"),
    service_type: "regular",
    square_footage: 1199,
    bedrooms: 2,
    bathrooms: 1,
    main_floor: [],
    custom_service_description: "",
    custom_service_minutes: 0,
    pet_hair_level: "none",
    customer_name: "Anna Smith",
    customer_email: `anna${counter}@example.com`,
    customer_phone: "4035550123",
    customer_address: "123 Main St SW, Calgary",
    estimated_subtotal_cents: 18000,
    travel_fee_cents: 0,
    gst_cents: 900,
    estimated_total_cents: 18900,
    billable_hours: 2,
    ...overrides,
  };
}

export const insertBooking = (overrides: Row = {}) =>
  getTestDb().from("bookings").insert(bookingRow(overrides)).select().single();

export const insertBlock = (booking_date: string, note: string | null = null) =>
  getTestDb()
    .from("manual_day_blocks")
    .insert({ booking_date, note })
    .select()
    .single();

export const setStatus = (id: string, status: string) =>
  getTestDb().from("bookings").update({ status }).eq("id", id);
