export enum ServiceType {
  REGULAR = "regular",
  DEEP_CLEAN = "deep-clean",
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

/** The areas of the main floor, in the order the price table lists them. */
export enum MainFloorArea {
  KITCHEN = "kitchen",
  LIVING_ROOM = "living-room",
  DINING_ROOM = "dining-room",
  PANTRY = "pantry",
  ENTRANCE_HALLWAYS = "entrance-hallways",
}

/** The card the customer chose for the main floor. */
export enum MainFloorChoice {
  WHOLE = "whole",
  PICK = "pick",
  SKIP = "skip",
}

/** How the fridge is when we arrive. Full means we empty it first. */
export enum FridgeCondition {
  NONE = "none",
  EMPTIED = "emptied",
  FULL = "full",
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

interface FurnitureCleaning {
  oneSeater: number;
  twoSeater: number;
  threeSeater: number;
  chair: number;
}

/** Everything the customer enters except the date. */
export interface BookingDetails {
  serviceType: ServiceType;
  frequency: CleaningFrequency;
  startHour: number;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  /** The main floor areas to clean; empty when none. */
  mainFloor: MainFloorArea[];
  windows: number;
  petHairLevel: PetHairLevel;

  hasBasement: boolean;
  blindsWindows: number;
  hasLaundryRoom: boolean;
  staircases: number;
  bedsheetChanges: number;

  // Appliances
  fridge: FridgeCondition;
  cleanOven: boolean;

  // A task the form does not list: what it is, and its work minutes.
  customServiceDescription: string;
  customServiceMinutes: number;

  // Furniture Cleaning
  furnitureCleaning: FurnitureCleaning;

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

  // Implied by the consent line under the send button.
  termsAccepted: boolean;
}

/** Form state. Bookings are date-only, no time selection. */
export type BookingFormData = BookingDetails & {
  selectedDate: Date | null;
  /** Null until the customer chooses a main floor card; the form cannot be sent before. */
  mainFloorChoice: MainFloorChoice | null;
};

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
