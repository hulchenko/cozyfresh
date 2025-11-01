export enum ServiceType {
  RESIDENTIAL = 'residential',
  COMMERCIAL = 'commercial',
  POST_CONSTRUCTION = 'post-construction',
  MOVE_OUT = 'move-out',
}

export enum PetHairLevel {
  NONE = 'none',
  LIGHT = 'light',
  MODERATE = 'moderate',
  HEAVY = 'heavy',
}

export enum BookingStep {
  SERVICE_DETAILS = 0,
  ADD_ONS = 1,
  DATE_TIME = 2,
  CONTACT = 3,
  REVIEW = 4,
}

export interface FurnitureCleaning {
  lazyBoys: number;
  chairs: number;
  sofa2Seater: number;
  sofa3Seater: number;
}

export interface BookingFormData {
  // Service Details (Step 1)
  serviceType: ServiceType;
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  kitchens: number;
  windows: number;
  petHairLevel: PetHairLevel;

  // Add-Ons (Step 2)
  hasBasement: boolean;
  hasCeilingFans: boolean;
  blindsWindows: number;
  hasLaundryRoom: boolean;
  staircases: number;
  bedsheetChanges: number;
  
  // Deep Cleaning Options
  cleanFridge: boolean;
  cleanOven: boolean;
  
  // Furniture Cleaning
  furnitureCleaning: FurnitureCleaning;

  // Date & Time (Step 3)
  selectedDate: Date | null;
  selectedTime: string;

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

