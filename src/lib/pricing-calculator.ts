import {
  PRICING_CONFIG,
  isDeepCleaning,
  travelFeeDollars,
} from "./pricing-config";
import { fridgeLabel } from "./booking-utils";
import {
  FridgeCondition,
  type BookingDetails,
  type PriceBreakdown,
  type PriceLineItem,
  type ServiceType,
} from "@/types/booking";

export function calculateBookingPrice(
  formData: BookingDetails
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
    // Regular: 45 min for <1200 sqft, 55 min for >=1200 sqft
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
  if (formData.fridge !== FridgeCondition.NONE) {
    const minutes = PRICING_CONFIG.fixedTimes.fridge[formData.fridge];
    totalMinutes += minutes;
    lineItems.push({
      description: fridgeLabel(formData.fridge) ?? "Fridge",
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

  // Calculate costs. Money is computed in whole cents: GST is rounded half-up
  // once, on the taxable subtotal (services, fixed fees and travel fee).
  const baseLaborCents = Math.round(
    billableHours * PRICING_CONFIG.hourlyRate.total * 100
  );
  const fixedFeesCents = lineItems.reduce(
    (sum, item) => sum + Math.round(item.price * 100),
    0
  );
  const travelFeeCents = Math.round(travelFeeDollars(formData.city) * 100);
  const subtotalCents = baseLaborCents + fixedFeesCents + travelFeeCents;
  const gstCents = Math.round(subtotalCents * PRICING_CONFIG.tax.gst);
  const totalCents = subtotalCents + gstCents;

  return {
    lineItems,
    totalMinutes,
    billableHours,
    baseLabor: baseLaborCents / 100,
    fixedFees: fixedFeesCents / 100,
    subtotal: subtotalCents / 100,
    gst: gstCents / 100,
    travelFee: travelFeeCents / 100,
    total: totalCents / 100,
    subtotalCents,
    gstCents,
    travelFeeCents,
    totalCents,
  };
}

export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString("en-CA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

// Compact form for tight spaces, e.g. "2h" or "3h 15m".
export function formatEstimatedTimeShort(billableHours: number): string {
  const roundedMinutes = Math.round((billableHours * 60) / 15) * 15;
  const hours = Math.floor(roundedMinutes / 60);
  const mins = roundedMinutes % 60;

  return [hours > 0 && `${hours}h`, mins > 0 && `${mins}m`]
    .filter(Boolean)
    .join(" ");
}

export function formatEstimatedTime(billableHours: number): string {
  const totalMinutes = billableHours * 60;
  const roundedMinutes = Math.round(totalMinutes / 15) * 15;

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

export function formatCents(cents: number): string {
  return formatCurrency(cents / 100);
}

type StoredEstimateSource = {
  estimated_subtotal_cents: number;
  travel_fee_cents: number;
  gst_cents: number;
  estimated_total_cents: number;
};

/** The Estimate stored on a booking; never recomputed from current prices. */
export function storedEstimate(booking: StoredEstimateSource) {
  return {
    subtotalCents: booking.estimated_subtotal_cents,
    travelFeeCents: booking.travel_fee_cents,
    gstCents: booking.gst_cents,
    totalCents: booking.estimated_total_cents,
  };
}
