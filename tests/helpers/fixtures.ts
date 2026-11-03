import {
  CleaningFrequency,
  PetHairLevel,
  ServiceType,
  type BookingDetails,
} from "@/types/booking";
import type { Booking } from "@/types/database";

export const CITIES = [
  "calgary",
  "airdrie",
  "cochrane",
  "chestermere",
  "okotoks",
  "strathmore",
] as const;

export type Overrides = Record<string, unknown>;

const details = {
  serviceType: ServiceType.REGULAR,
  frequency: CleaningFrequency.ONE_TIME,
  startHour: 9,
  squareFootage: 1199,
  bedrooms: 2,
  bathrooms: 1,
  mainFloor: [],
  customServiceDescription: "",
  customServiceMinutes: 0,
  windows: 0,
  petHairLevel: PetHairLevel.NONE,
  hasBasement: false,
  blindsWindows: 0,
  hasLaundryRoom: false,
  staircases: 0,
  bedsheetChanges: 0,
  fridge: "none",
  cleanOven: false,
  furnitureCleaning: { oneSeater: 0, twoSeater: 0, threeSeater: 0, chair: 0 },
  city: "calgary",
  name: "Anna Smith",
  email: "anna@example.com",
  phone: "(403) 555-0123",
  address: "123 Main St SW, Calgary",
  parking: "",
  accessDetails: "",
  additionalNotes: "",
  termsAccepted: true,
};

// The big example from the design review: 1,080 minutes of work, shared by two
// cleaners, billed as 9 h.
export const BIG: Overrides = {
  bedrooms: 1,
  bathrooms: 3,
  mainFloor: [
    "kitchen",
    "living-room",
    "dining-room",
    "pantry",
    "entrance-hallways",
  ],
  hasLaundryRoom: true,
  hasBasement: true,
  staircases: 7,
  fridge: "full",
  cleanOven: true,
  blindsWindows: 6,
  bedsheetChanges: 6,
  windows: 4,
  furnitureCleaning: { oneSeater: 1, twoSeater: 2, threeSeater: 3, chair: 4 },
  petHairLevel: "light",
  city: "airdrie",
};

/** Pricing input. Cast because the intended shape (city, no client flags) is ahead of the types. */
export function makeDetails(overrides: Overrides = {}): BookingDetails {
  return { ...details, ...overrides } as unknown as BookingDetails;
}

/** What the browser sends to the server: details plus the date as YYYY-MM-DD. */
export function makeSubmission(overrides: Overrides = {}): Overrides {
  return { ...details, selectedDate: "2026-11-05", ...overrides };
}

/** A stored booking row, including the columns the new Estimate adds. */
export function makeBookingRow(overrides: Overrides = {}): Booking {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    booking_date: "2026-11-05",
    status: "active",
    cancellation_token: "T".repeat(32),
    service_type: "regular",
    square_footage: 1199,
    bedrooms: 2,
    bathrooms: 1,
    main_floor: [],
    custom_service_description: "",
    custom_service_minutes: 0,
    windows: 0,
    pet_hair_level: "none",
    frequency: "one-time",
    start_hour: 9,
    has_basement: false,
    has_laundry_room: false,
    staircases: 0,
    blinds_windows: 0,
    bedsheet_changes: 0,
    fridge: "none",
    clean_oven: false,
    furniture_cleaning: {
      oneSeater: 0,
      twoSeater: 0,
      threeSeater: 0,
      chair: 0,
    },
    customer_name: "Anna Smith",
    customer_email: "anna@example.com",
    customer_phone: "(403) 555-0123",
    customer_address: "123 Main St SW, Calgary",
    parking_instructions: null,
    access_details: null,
    additional_notes: null,
    billable_hours: 3.25,
    created_at: "2026-11-03T16:00:00Z",
    updated_at: "2026-11-03T16:00:00Z",
    completed_at: null,
    cancelled_at: null,
    reminder_sent_at: null,
    city: "airdrie",
    travel_fee_cents: 5000,
    estimated_subtotal_cents: 46250,
    gst_cents: 2313,
    estimated_total_cents: 48563,
    late_cancellation: false,
    ...overrides,
  } as unknown as Booking;
}
