import {
  FridgeCondition,
  MainFloorArea,
  ServiceType,
  type City,
} from "@/types/booking";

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

  // Homes under this size are "small"; this size and over are "large".
  homeSizeThreshold: 1200, // sq ft

  // Work minutes, both cleaners' time added up. One column per service and
  // home size. The main floor total is the sum of its five areas.
  roomTimes: {
    [ServiceType.REGULAR]: {
      small: {
        bedroom: 60,
        bathroom: 60,
        basement: 60,
        mainFloor: {
          [MainFloorArea.KITCHEN]: 120,
          [MainFloorArea.LIVING_ROOM]: 30,
          [MainFloorArea.DINING_ROOM]: 20,
          [MainFloorArea.PANTRY]: 25,
          [MainFloorArea.ENTRANCE_HALLWAYS]: 15,
        },
      },
      large: {
        bedroom: 60,
        bathroom: 90,
        basement: 90,
        mainFloor: {
          [MainFloorArea.KITCHEN]: 180,
          [MainFloorArea.LIVING_ROOM]: 45,
          [MainFloorArea.DINING_ROOM]: 25,
          [MainFloorArea.PANTRY]: 30,
          [MainFloorArea.ENTRANCE_HALLWAYS]: 20,
        },
      },
    },
    [ServiceType.DEEP_CLEAN]: {
      small: {
        bedroom: 90,
        bathroom: 90,
        basement: 90,
        mainFloor: {
          [MainFloorArea.KITCHEN]: 180,
          [MainFloorArea.LIVING_ROOM]: 45,
          [MainFloorArea.DINING_ROOM]: 30,
          [MainFloorArea.PANTRY]: 35,
          [MainFloorArea.ENTRANCE_HALLWAYS]: 25,
        },
      },
      large: {
        bedroom: 90,
        bathroom: 135,
        basement: 135,
        mainFloor: {
          [MainFloorArea.KITCHEN]: 270,
          [MainFloorArea.LIVING_ROOM]: 70,
          [MainFloorArea.DINING_ROOM]: 40,
          [MainFloorArea.PANTRY]: 40,
          [MainFloorArea.ENTRANCE_HALLWAYS]: 30,
        },
      },
    },
  },

  // Items whose time depends on the service but not on the home size.
  itemTimes: {
    [ServiceType.REGULAR]: {
      window: 15,
      blindsPerWindow: 5,
      bedsheetChange: 20,
    },
    [ServiceType.DEEP_CLEAN]: {
      window: 30,
      blindsPerWindow: 30,
      bedsheetChange: 20,
    },
  },

  // Items that take the same time everywhere.
  fixedTimes: {
    laundryRoom: 15,
    staircase: 15,
    fridge: {
      [FridgeCondition.EMPTIED]: 90,
      [FridgeCondition.FULL]: 120,
    },
    oven: 120,
  },

  // A task the form does not list: the customer sets its work minutes.
  customService: {
    stepMinutes: 15,
    maxMinutes: 480,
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
};

const HOME_SIZE_THRESHOLD = PRICING_CONFIG.homeSizeThreshold;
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

export const isDeepCleaning = (serviceType: ServiceType): boolean =>
  serviceType === ServiceType.DEEP_CLEAN;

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
