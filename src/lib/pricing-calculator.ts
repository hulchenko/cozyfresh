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
  ServiceType,
} from "@/types/booking";

export function calculateBookingPrice(
  formData: BookingDetails
): PriceBreakdown {
  const lineItems: PriceLineItem[] = [];
  let totalMinutes = 0;

  const service = isDeepCleaning(formData.serviceType as ServiceType)
    ? ServiceType.DEEP_CLEAN
    : ServiceType.REGULAR;
  const size =
    formData.squareFootage < PRICING_CONFIG.homeSizeThreshold
      ? "small"
      : "large";
  const rooms = PRICING_CONFIG.roomTimes[service][size];
  const items = PRICING_CONFIG.itemTimes[service];
  const { fixedTimes } = PRICING_CONFIG;

  const addTime = (description: string, minutes: number) => {
    totalMinutes += minutes;
    lineItems.push({ description, minutes, price: 0 });
  };
  const counted = (count: number, word: string) =>
    `${count} ${word}${count > 1 ? "s" : ""}`;

  if (formData.bedrooms > 0) {
    addTime(
      counted(formData.bedrooms, "Bedroom"),
      formData.bedrooms * rooms.bedroom
    );
  }

  if (formData.bathrooms > 0) {
    addTime(
      counted(formData.bathrooms, "Bathroom"),
      formData.bathrooms * rooms.bathroom
    );
  }

  const mainFloor = new Set(formData.mainFloor);
  if (mainFloor.size > 0) {
    addTime(
      "Main floor",
      [...mainFloor].reduce((sum, area) => sum + rooms.mainFloor[area], 0)
    );
  }

  if (formData.hasBasement) addTime("Basement", rooms.basement);

  if (formData.hasLaundryRoom) addTime("Laundry Room", fixedTimes.laundryRoom);

  if (formData.staircases > 0) {
    addTime(
      counted(formData.staircases, "Staircase"),
      formData.staircases * fixedTimes.staircase
    );
  }

  if (formData.fridge !== FridgeCondition.NONE) {
    addTime(
      fridgeLabel(formData.fridge) ?? "Fridge",
      fixedTimes.fridge[formData.fridge]
    );
  }

  if (formData.cleanOven) addTime("Oven Deep Clean", fixedTimes.oven);

  if (formData.blindsWindows > 0) {
    addTime(
      `Blinds/Curtains (${formData.blindsWindows} windows)`,
      formData.blindsWindows * items.blindsPerWindow
    );
  }

  if (formData.bedsheetChanges > 0) {
    addTime(
      counted(formData.bedsheetChanges, "Bedsheet Change"),
      formData.bedsheetChanges * items.bedsheetChange
    );
  }

  if (formData.windows > 0) {
    addTime(
      counted(formData.windows, "Window"),
      formData.windows * items.window
    );
  }

  if (formData.customServiceMinutes > 0) {
    addTime("Custom service", formData.customServiceMinutes);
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
