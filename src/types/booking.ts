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

export interface BookingFormData {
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

  // Date (Step 3) - Date-only booking, no time selection
  selectedDate: Date | null;

  // Contact Info (Step 4)
  name: string;
  email: string;
  phone: string;
  address: string;
  parking: string;
  accessDetails: string;
  additionalNotes: string;

  // Location for travel fee calculation
  isWithinCalgary: boolean;
  requiresTravelFee: boolean;

  // Review & Terms (Step 5)
  termsAccepted: boolean;
}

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
  subtotal: number;
  gst: number;
  travelFee: number;
  total: number;
}

export interface FormErrors {
  [key: string]: string;
}
