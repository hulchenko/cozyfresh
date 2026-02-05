import { PRICING_CONFIG, ACTIVE_PROMO, isDeepCleaning } from "./pricing-config";
import type {
  BookingFormData,
  PriceBreakdown,
  PriceLineItem,
  PromoDiscount,
  ServiceType,
} from "@/types/booking";

export function calculateBookingPrice(
  formData: BookingFormData
): PriceBreakdown {
  const lineItems: PriceLineItem[] = [];
  let totalMinutes = 0;

  const isDeep = isDeepCleaning(formData.serviceType as ServiceType);
  const isSmallProperty =
    formData.squareFootage <
    PRICING_CONFIG.roomTimes.regular.smallProperty.threshold;

  // Determine minutes per room based on service type
  let minutesPerRoom: number;
  if (isDeep) {
    // Deep cleaning: always 60 min/room, not affected by square footage
    minutesPerRoom = PRICING_CONFIG.roomTimes.deepCleaning.minutesPerRoom;
  } else {
    // Regular/AirBnb: 45 min for <1200 sqft, 55 min for >=1200 sqft
    minutesPerRoom = isSmallProperty
      ? PRICING_CONFIG.roomTimes.regular.smallProperty.minutesPerRoom
      : PRICING_CONFIG.roomTimes.regular.largeProperty.minutesPerRoom;
  }

  // Bedrooms
  if (formData.bedrooms > 0) {
    const minutes = formData.bedrooms * minutesPerRoom;
    totalMinutes += minutes;
    lineItems.push({
      description: `${formData.bedrooms} Bedroom${formData.bedrooms > 1 ? "s" : ""}`,
      minutes,
      price: 0,
    });
  }

  // Bathrooms
  if (formData.bathrooms > 0) {
    const minutes = formData.bathrooms * minutesPerRoom;
    totalMinutes += minutes;
    lineItems.push({
      description: `${formData.bathrooms} Bathroom${formData.bathrooms > 1 ? "s" : ""}`,
      minutes,
      price: 0,
    });
  }

  // Kitchens (90 min for deep clean, 60 min for regular)
  if (formData.kitchens > 0) {
    const kitchenMinutes = isDeep
      ? PRICING_CONFIG.roomTimes.deepCleaning.kitchen
      : PRICING_CONFIG.fixedTimes.kitchen;
    const minutes = formData.kitchens * kitchenMinutes;
    totalMinutes += minutes;
    lineItems.push({
      description: `${formData.kitchens} Kitchen${formData.kitchens > 1 ? "s" : ""}`,
      minutes,
      price: 0,
    });
  }

  // Laundry Room
  if (formData.hasLaundryRoom) {
    const minutes = PRICING_CONFIG.fixedTimes.laundryRoom;
    totalMinutes += minutes;
    lineItems.push({
      description: "Laundry Room",
      minutes,
      price: 0,
    });
  }

  // Basement (uses same minutesPerRoom logic as bedrooms/bathrooms)
  if (formData.hasBasement) {
    const minutes = minutesPerRoom;
    totalMinutes += minutes;
    lineItems.push({
      description: "Basement",
      minutes,
      price: 0,
    });
  }

  // Staircases
  if (formData.staircases > 0) {
    const minutes = formData.staircases * PRICING_CONFIG.fixedTimes.staircase;
    totalMinutes += minutes;
    lineItems.push({
      description: `${formData.staircases} Staircase${formData.staircases > 1 ? "s" : ""}`,
      minutes,
      price: 0,
    });
  }

  // Fridge
  if (formData.cleanFridge) {
    const minutes = PRICING_CONFIG.fixedTimes.fridge;
    totalMinutes += minutes;
    lineItems.push({
      description: "Fridge Deep Clean",
      minutes,
      price: 0,
    });
  }

  // Oven
  if (formData.cleanOven) {
    const minutes = PRICING_CONFIG.fixedTimes.oven;
    totalMinutes += minutes;
    lineItems.push({
      description: "Oven Deep Clean",
      minutes,
      price: 0,
    });
  }

  // Blinds/Curtains
  if (formData.blindsWindows > 0) {
    const minutes =
      formData.blindsWindows * PRICING_CONFIG.fixedTimes.blindsPerWindow;
    totalMinutes += minutes;
    lineItems.push({
      description: `Blinds/Curtains (${formData.blindsWindows} windows)`,
      minutes,
      price: 0,
    });
  }

  // Bedsheet Changes
  if (formData.bedsheetChanges > 0) {
    const minutes =
      formData.bedsheetChanges * PRICING_CONFIG.fixedTimes.bedsheetChange;
    totalMinutes += minutes;
    lineItems.push({
      description: `${formData.bedsheetChanges} Bedsheet Change${formData.bedsheetChanges > 1 ? "s" : ""}`,
      minutes,
      price: 0,
    });
  }

  // Windows (time-based)
  if (formData.windows > 0) {
    const minutes = formData.windows * PRICING_CONFIG.fixedTimes.window;
    totalMinutes += minutes;
    lineItems.push({
      description: `${formData.windows} Window${formData.windows > 1 ? "s" : ""}`,
      minutes,
      price: 0,
    });
  }

  // Furniture Cleaning
  const { oneSeater, twoSeater, threeSeater, chair } =
    formData.furnitureCleaning;

  if (oneSeater > 0) {
    const price = oneSeater * PRICING_CONFIG.furniture.oneSeater;
    lineItems.push({
      description: `${oneSeater} 1-Seater${oneSeater > 1 ? "s" : ""}`,
      price,
    });
  }

  if (twoSeater > 0) {
    const price = twoSeater * PRICING_CONFIG.furniture.twoSeater;
    lineItems.push({
      description: `${twoSeater} 2-Seater${twoSeater > 1 ? "s" : ""}`,
      price,
    });
  }

  if (threeSeater > 0) {
    const price = threeSeater * PRICING_CONFIG.furniture.threeSeater;
    lineItems.push({
      description: `${threeSeater} 3-Seater${threeSeater > 1 ? "s" : ""}`,
      price,
    });
  }

  if (chair > 0) {
    const price = chair * PRICING_CONFIG.furniture.chair;
    lineItems.push({
      description: `${chair} Chair${chair > 1 ? "s" : ""}`,
      price,
    });
  }

  // Pet Hair Surcharge
  const petHairLevel =
    formData.petHairLevel.toLowerCase() as keyof typeof PRICING_CONFIG.petHair;
  const petHairPrice = PRICING_CONFIG.petHair[petHairLevel] || 0;
  if (petHairPrice > 0) {
    const levelLabel =
      formData.petHairLevel.charAt(0).toUpperCase() +
      formData.petHairLevel.slice(1);
    lineItems.push({
      description: `Pet Hair Surcharge (${levelLabel})`,
      price: petHairPrice,
    });
  }

  // Calculate billable hours (2 hour minimum, round to 15-min increments)
  // Divide by 2 because 2 cleaners work simultaneously
  const totalHours = totalMinutes / 60 / 2;
  const billableHours = Math.max(
    PRICING_CONFIG.minimums.hours,
    Math.ceil(totalHours * 4) / 4
  );

  // Calculate costs
  const baseLabor = billableHours * PRICING_CONFIG.hourlyRate.total;
  const fixedFees = lineItems.reduce((sum, item) => sum + item.price, 0);
  const subtotal = baseLabor + fixedFees;

  let promo: PromoDiscount | undefined;
  let discountedSubtotal = subtotal;

  if (ACTIVE_PROMO.enabled) {
    const discountAmount = subtotal * (ACTIVE_PROMO.discountPercent / 100);
    promo = {
      code: ACTIVE_PROMO.title,
      percent: ACTIVE_PROMO.discountPercent,
      amount: discountAmount,
    };
    discountedSubtotal = subtotal - discountAmount;
  }

  const gst = discountedSubtotal * PRICING_CONFIG.tax.gst;
  const travelFee = formData.requiresTravelFee
    ? PRICING_CONFIG.travelFees.within50km
    : 0;
  const total = discountedSubtotal + gst + travelFee;

  return {
    lineItems,
    totalMinutes,
    billableHours,
    baseLabor,
    fixedFees,
    subtotal,
    promo,
    discountedSubtotal,
    gst,
    travelFee,
    total,
  };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}min`;
  if (mins === 0) return `${hours}hr`;
  return `${hours}hr ${mins}min`;
}

export function formatEstimatedTime(billableHours: number): string {
  // Convert billable hours to minutes for calculation
  const totalMinutes = billableHours * 60;

  // Since 2 cleaners work simultaneously, actual time is half
  // But we show the total time it will take (not per cleaner)
  const actualMinutes = totalMinutes / 2;

  // Round to nearest 15 minutes
  const roundedMinutes = Math.round(actualMinutes / 15) * 15;

  const hours = Math.floor(roundedMinutes / 60);
  const mins = roundedMinutes % 60;

  if (hours === 0) {
    return `${mins} ${mins === 1 ? "minute" : "minutes"}`;
  }

  if (mins === 0) {
    return `${hours} ${hours === 1 ? "hour" : "hours"}`;
  }

  return `${hours} ${hours === 1 ? "hour" : "hours"} ${mins} ${mins === 1 ? "minute" : "minutes"}`;
}
