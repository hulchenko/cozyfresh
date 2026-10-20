import { ServiceType, type City } from "@/types/booking";

export const PRICING_CONFIG = {
  hourlyRate: {
    perCleaner: 45,
    total: 90,
  },

  minimums: {
    hours: 2,
    charge: 180,
  },

  billingIncrement: 15, // minutes

  roomTimes: {
    regular: {
      smallProperty: {
        threshold: 1200, // sq ft
        minutesPerRoom: 45,
      },
      largeProperty: {
        minutesPerRoom: 55,
      },
    },
    deepCleaning: {
      minutesPerRoom: 60,
      kitchen: 90, // Deep clean has longer kitchen time
    },
  },

  fixedTimes: {
    kitchen: 60, // Regular cleaning
    laundryRoom: 15,
    staircase: 15,
    fridge: 60,
    oven: 120,
    window: 15,
    blindsPerWindow: 5,
    bedsheetChange: 10,
  },

  furniture: {
    oneSeater: 60,
    twoSeater: 100,
    threeSeater: 150,
    chair: 10,
  },

  petHair: {
    none: 0,
    light: 20,
    moderate: 40,
    heavy: 60,
  },

  travelFees: {
    calgary: 0,
    nearbyTown: 50,
  },

  tax: {
    gst: 0.05, // 5%
  },
} as const;

export const PRICING_DISPLAY = {
  perCleaner: `$${PRICING_CONFIG.hourlyRate.perCleaner}`,
  totalHourly: `$${PRICING_CONFIG.hourlyRate.total}`,
  minimumCharge: `$${PRICING_CONFIG.minimums.charge}`,
  minimumHours: PRICING_CONFIG.minimums.hours,
  travelFee: `$${PRICING_CONFIG.travelFees.nearbyTown}`,
  typicalRangeLow: `$${PRICING_CONFIG.minimums.charge}`,
  typicalRangeHigh: `$${PRICING_CONFIG.minimums.charge * 2}`,
};

const HOME_SIZE_THRESHOLD =
  PRICING_CONFIG.roomTimes.regular.smallProperty.threshold;
const HOME_SIZE_THRESHOLD_LABEL = HOME_SIZE_THRESHOLD.toLocaleString("en-CA");

export const formatHomeSize = (squareFootage: number): string =>
  squareFootage < HOME_SIZE_THRESHOLD
    ? `Under ${HOME_SIZE_THRESHOLD_LABEL} sq ft`
    : `${HOME_SIZE_THRESHOLD_LABEL} sq ft or more`;

// Customers pick a bracket, not an exact size; the stored square footage
// only marks which side of the pricing threshold the home is on.
export const HOME_SIZE_OPTIONS = [
  HOME_SIZE_THRESHOLD - 1,
  HOME_SIZE_THRESHOLD,
].map((squareFootage) => ({
  squareFootage,
  label: formatHomeSize(squareFootage),
}));

// Move-in/out is priced like a deep clean; Airbnb turnovers like a regular one.
export const isDeepCleaning = (serviceType: ServiceType): boolean => {
  return (
    serviceType === ServiceType.DEEP_CLEAN ||
    serviceType === ServiceType.MOVE_IN_OUT
  );
};

export const CITY_LABELS: Record<City, string> = {
  calgary: "Calgary",
  airdrie: "Airdrie",
  cochrane: "Cochrane",
  chestermere: "Chestermere",
  okotoks: "Okotoks",
  strathmore: "Strathmore",
};

export const travelFeeDollars = (city: City): number =>
  city === "calgary"
    ? PRICING_CONFIG.travelFees.calgary
    : PRICING_CONFIG.travelFees.nearbyTown;
