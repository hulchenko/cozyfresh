import {
  fridgeLabel,
  mainFloorValue,
  upholsteryParts,
} from "@/lib/booking-wording";
import type { BookingDetails } from "@/types/booking";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import { CITY_LABELS, PRICING_CONFIG } from "@/lib/pricing-config";

export type EstimateLineKey = "cleaning" | "upholstery" | "pet" | "travel";

export interface EstimateLine {
  key: EstimateLineKey;
  label: string;
  detail?: string;
  cents: number;
}

/** What the customer sees: plain words and dollar lines, never per-item minutes. */
export interface EstimateView {
  subtotalCents: number;
  gstCents: number;
  totalCents: number;
  rooms: string[];
  extras: string[];
  lines: EstimateLine[];
  /** The working behind the cleaning line, shown only when asked for. */
  time: {
    cleaners: number;
    workMinutes: number;
    perCleanerMinutes: number;
    billableMinutes: number;
    atMinimum: boolean;
    minimumMinutes: number;
    hourlyRateCents: number;
  };
}

/** "6 h 45 min", "2 h", "45 min". */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  const parts = [hours > 0 && `${hours} h`, rest > 0 && `${rest} min`].filter(
    Boolean
  );
  return parts.length > 0 ? parts.join(" ") : "0 min";
}

const count = (n: number, singular: string, plural = `${singular}s`) =>
  `${n} ${n === 1 ? singular : plural}`;

const CLEANERS = 2;

export function buildEstimateView(details: BookingDetails): EstimateView {
  const price = calculateBookingPrice(details);
  const { furnitureCleaning: furniture } = details;

  const mainFloor = mainFloorValue(details.mainFloor);
  const rooms = [
    details.bedrooms > 0 && count(details.bedrooms, "bedroom"),
    details.bathrooms > 0 && count(details.bathrooms, "bathroom"),
    mainFloor && `Main floor: ${mainFloor}`,
  ].filter((room): room is string => !!room);

  const extras = [
    details.hasLaundryRoom && "Laundry room",
    details.hasBasement && "Basement",
    details.staircases > 0 && count(details.staircases, "staircase"),
    fridgeLabel(details.fridge),
    details.cleanOven && "Oven",
    details.customServiceMinutes > 0 && "Custom service",
    details.blindsWindows > 0 &&
      `Blinds · ${count(details.blindsWindows, "window")}`,
    details.bedsheetChanges > 0 &&
      count(details.bedsheetChanges, "bedsheet change"),
    details.windows > 0 && count(details.windows, "window"),
  ].filter((extra): extra is string => !!extra);

  const billableMinutes = Math.round(price.billableHours * 60);
  const lines: EstimateLine[] = [
    {
      key: "cleaning",
      label: "Cleaning",
      detail: `${CLEANERS} cleaners · about ${formatDuration(billableMinutes)}`,
      cents: Math.round(price.baseLabor * 100),
    },
  ];

  const upholstery = [
    [
      furniture.oneSeater,
      "1-seater",
      "1-seater",
      PRICING_CONFIG.furniture.oneSeater,
    ],
    [
      furniture.twoSeater,
      "2-seater",
      "2-seater",
      PRICING_CONFIG.furniture.twoSeater,
    ],
    [
      furniture.threeSeater,
      "3-seater",
      "3-seater",
      PRICING_CONFIG.furniture.threeSeater,
    ],
    [furniture.chair, "chair", "chairs", PRICING_CONFIG.furniture.chair],
  ] as const;
  const chosen = upholstery.filter(([n]) => n > 0);
  if (chosen.length > 0) {
    lines.push({
      key: "upholstery",
      label: "Upholstery",
      detail: upholsteryParts(furniture).join(" · "),
      cents: chosen.reduce((sum, [n, , , each]) => sum + n * each * 100, 0),
    });
  }

  const petCents = Math.round(
    (PRICING_CONFIG.petHair[details.petHairLevel] ?? 0) * 100
  );
  if (petCents > 0) {
    lines.push({
      key: "pet",
      label: "Pet hair",
      detail:
        details.petHairLevel.charAt(0).toUpperCase() +
        details.petHairLevel.slice(1),
      cents: petCents,
    });
  }

  if (price.travelFeeCents > 0) {
    lines.push({
      key: "travel",
      label: "Travel fee",
      detail: CITY_LABELS[details.city],
      cents: price.travelFeeCents,
    });
  }

  const minimumMinutes = PRICING_CONFIG.minimums.hours * 60;
  return {
    subtotalCents: price.subtotalCents,
    gstCents: price.gstCents,
    totalCents: price.totalCents,
    rooms,
    extras,
    lines,
    time: {
      cleaners: CLEANERS,
      workMinutes: price.totalMinutes,
      perCleanerMinutes: Math.ceil(price.totalMinutes / CLEANERS),
      billableMinutes,
      atMinimum: price.totalMinutes / CLEANERS < minimumMinutes,
      minimumMinutes,
      hourlyRateCents: PRICING_CONFIG.hourlyRate.total * 100,
    },
  };
}
