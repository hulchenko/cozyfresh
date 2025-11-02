export const PRICING_CONFIG = {
  hourlyRate: {
    perCleaner: 50,
    total: 100, // 2 cleaners minimum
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
    basement: 45,
    staircase: 15,
    fridge: 30,
    oven: 40,
    blindsPerWindow: 5,
    bedsheetChange: 10,
  },

  fixedPrices: {
    window: 5,
    fridgeFee: 20,
    ovenFee: 35,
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

export type ServiceType = 'regular' | 'deep-clean';

export const isDeepCleaning = (serviceType: ServiceType): boolean => {
  return serviceType === 'deep-clean';
};

