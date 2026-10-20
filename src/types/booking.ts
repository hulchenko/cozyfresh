export enum ServiceType {
  REGULAR = "regular",
  AIRBNB = "airbnb",
  DEEP_CLEAN = "deep-clean",
  MOVE_IN_OUT = "move-in-out",
}

export enum CleaningFrequency {
  ONE_TIME = "one-time",
  WEEKLY = "weekly",
  BIWEEKLY = "biweekly",
  MONTHLY = "monthly",
}

export enum PetHairLevel {
  NONE = "none",
  LIGHT = "light",
  MODERATE = "moderate",
  HEAVY = "heavy",
}

export const CITIES = [
  "calgary",
  "airdrie",
  "cochrane",
  "chestermere",
  "okotoks",
  "strathmore",
] as const;

export type City = (typeof CITIES)[number];

export enum BookingStep {
  SERVICE_DETAILS = 0,
  ADD_ONS = 1,
  DATE_TIME = 2,
  CONTACT = 3,
  REVIEW = 4,
}

interface FurnitureCleaning {
  oneSeater: number;
  twoSeater: number;
  threeSeater: number;
  chair: number;
}

/** Everything the customer enters except the date. */
export interface BookingDetails {
  // Service Details (Step 1)
  serviceType: ServiceType;
  frequency: CleaningFrequency;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  kitchens: number;
  windows: number;
  petHairLevel: PetHairLevel;

  // Add-Ons (Step 2)
  hasBasement: boolean;
  blindsWindows: number;
  hasLaundryRoom: boolean;
  staircases: number;
  bedsheetChanges: number;

  // Deep Cleaning Options
  cleanFridge: boolean;
  cleanOven: boolean;

  // Furniture Cleaning
  furnitureCleaning: FurnitureCleaning;

  // Contact Info (Step 4)
  name: string;
  email: string;
  phone: string;
  address: string;
  parking: string;
  accessDetails: string;
  additionalNotes: string;

  // Decides the travel fee
  city: City;

  // Hidden field only bots fill in
  website?: string;

  // Review & Terms (Step 5)
  termsAccepted: boolean;
}

/** Wizard state. Bookings are date-only, no time selection. */
export type BookingFormData = BookingDetails & { selectedDate: Date | null };

/** What the server receives: the date travels as YYYY-MM-DD, never as an instant. */
export type BookingSubmission = BookingDetails & { selectedDate: string };

export interface PriceLineItem {
  description: string;
  minutes?: number;
  price: number;
}

export interface PriceBreakdown {
  lineItems: PriceLineItem[];
  totalMinutes: number;
  billableHours: number;
  baseLabor: number;
  fixedFees: number;
  /** Dollars, taxable: services, fixed fees and travel fee. */
  subtotal: number;
  gst: number;
  travelFee: number;
  total: number;
  /** The same amounts in whole cents; this is what gets stored. */
  subtotalCents: number;
  gstCents: number;
  travelFeeCents: number;
  totalCents: number;
}

export interface FormErrors {
  [key: string]: string;
}
