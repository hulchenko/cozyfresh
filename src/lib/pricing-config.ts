export const PRICING_CONFIG = {
  hourlyRate: {
    perCleaner: 50,
    total: 100,
  },

  minimums: {
    hours: 2,
    charge: 200,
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
    calgaryCity: 0,
    within50km: 50,
  },

  tax: {
    gst: 0.05, // 5%
  },
} as const;

export const ACTIVE_PROMO = {
  enabled: true,
  discountPercent: 20,
  title: "Launch Special",
  description: "20% Off All Services",
} as const;

export const PRICING_DISPLAY = {
  perCleaner: `$${PRICING_CONFIG.hourlyRate.perCleaner}`,
  totalHourly: `$${PRICING_CONFIG.hourlyRate.total}`,
  minimumCharge: `$${PRICING_CONFIG.minimums.charge}`,
  minimumHours: PRICING_CONFIG.minimums.hours,
  travelFee: `$${PRICING_CONFIG.travelFees.within50km}`,
  typicalRangeLow: `$${PRICING_CONFIG.minimums.charge * (1 - ACTIVE_PROMO.discountPercent / 100)}`,
  typicalRangeHigh: `$${PRICING_CONFIG.minimums.charge * 2 * (1 - ACTIVE_PROMO.discountPercent / 100)}`,
};

export type ServiceType = "regular" | "deep-clean";

export const isDeepCleaning = (serviceType: ServiceType): boolean => {
  return serviceType === "deep-clean";
};
