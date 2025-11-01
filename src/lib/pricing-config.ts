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
    smallProperty: {
      threshold: 1200, // sq ft
      minutesPerRoom: 45,
    },
    largeProperty: {
      threshold: 1200, // sq ft
      minutesPerRoom: 55,
    },
    deepCleaning: {
      minutesPerRoom: 60,
    },
  },

  fixedTimes: {
    kitchen: 60,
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
    lazyBoy: 60,
    chair: 10,
    sofa2Seater: 100,
    sofa3Seater: 150,
  },

  travelFees: {
    calgaryCity: 0,
    within50km: 50,
  },

  tax: {
    gst: 0.05, // 5%
  },
} as const;

export type ServiceType = 'residential' | 'commercial' | 'post-construction' | 'move-out';

export const isDeepCleaning = (serviceType: ServiceType): boolean => {
  return serviceType === 'move-out' || serviceType === 'post-construction';
};

