import {
  CITY_LABELS,
  PRICING_CONFIG,
  isDeepCleaning,
  travelFeeDollars,
} from "@/lib/pricing-config";
import {
  fridgeLabel,
  mainFloorValue,
  upholsteryParts,
} from "@/lib/booking-utils";
import {
  FridgeCondition,
  ServiceType,
  type BookingDetails,
} from "@/types/booking";

export type EstimateLineKey = "cleaning" | "upholstery" | "pet" | "travel";

export interface EstimateLine {
  key: EstimateLineKey;
  label: string;
  detail?: string;
  cents: number;
}

export type UpholsteryKey = keyof BookingDetails["furnitureCleaning"];

export interface UpholsteryPriceRow {
  key: UpholsteryKey;
  /** "1-Seater · $60" */
  label: string;
  cents: number;
}

/** What the customer sees: plain words and dollar lines, never per-item minutes. */
export interface Estimate {
  /** Taxable: cleaning, upholstery, pet hair and travel fee. */
  subtotalCents: number;
  gstCents: number;
  travelFeeCents: number;
  totalCents: number;
  billableHours: number;
  rooms: string[];
  extras: string[];
  lines: EstimateLine[];
  upholsteryPrices: UpholsteryPriceRow[];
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

const CLEANERS = 2;

const UPHOLSTERY_KINDS: { key: UpholsteryKey; name: string }[] = [
  { key: "oneSeater", name: "1-Seater" },
  { key: "twoSeater", name: "2-Seater" },
  { key: "threeSeater", name: "3-Seater" },
  { key: "chair", name: "Chair" },
];

function workMinutes(details: BookingDetails): number {
  const service = isDeepCleaning(details.serviceType as ServiceType)
    ? ServiceType.DEEP_CLEAN
    : ServiceType.REGULAR;
  const size =
    details.squareFootage < PRICING_CONFIG.homeSizeThreshold
      ? "small"
      : "large";
  const rooms = PRICING_CONFIG.roomTimes[service][size];
  const items = PRICING_CONFIG.itemTimes[service];
  const { fixedTimes } = PRICING_CONFIG;

  const mainFloor = new Set(details.mainFloor);
  const mainFloorMinutes = [...mainFloor].reduce(
    (sum, area) => sum + rooms.mainFloor[area],
    0
  );

  return (
    details.bedrooms * rooms.bedroom +
    details.bathrooms * rooms.bathroom +
    mainFloorMinutes +
    (details.hasBasement ? rooms.basement : 0) +
    (details.hasLaundryRoom ? fixedTimes.laundryRoom : 0) +
    details.staircases * fixedTimes.staircase +
    (details.fridge !== FridgeCondition.NONE
      ? fixedTimes.fridge[details.fridge]
      : 0) +
    (details.cleanOven ? fixedTimes.oven : 0) +
    details.blindsWindows * items.blindsPerWindow +
    details.bedsheetChanges * items.bedsheetChange +
    details.windows * items.window +
    details.customServiceMinutes
  );
}

const count = (n: number, singular: string) =>
  `${n} ${singular}${n === 1 ? "" : "s"}`;

function roomsAndExtras(details: BookingDetails) {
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

  return { rooms, extras };
}

export function estimate(details: BookingDetails): Estimate {
  const { furnitureCleaning: furniture } = details;
  const workMins = workMinutes(details);

  // Two cleaners share the work; billed time rounds up to 15 minutes.
  const billableHours = Math.max(
    PRICING_CONFIG.minimums.hours,
    Math.ceil((workMins / 60 / CLEANERS) * 4) / 4
  );
  const billableMinutes = Math.round(billableHours * 60);

  const cleaningCents = Math.round(
    billableHours * PRICING_CONFIG.hourlyRate.total * 100
  );
  const upholsteryCents = UPHOLSTERY_KINDS.reduce(
    (sum, { key }) =>
      sum + furniture[key] * PRICING_CONFIG.furniture[key] * 100,
    0
  );
  const petHairLevel =
    details.petHairLevel.toLowerCase() as keyof typeof PRICING_CONFIG.petHair;
  const petCents = Math.round(
    (PRICING_CONFIG.petHair[petHairLevel] ?? 0) * 100
  );
  const travelFeeCents = Math.round(travelFeeDollars(details.city) * 100);

  // GST is rounded half-up once, on the whole taxable subtotal.
  const subtotalCents =
    cleaningCents + upholsteryCents + petCents + travelFeeCents;
  const gstCents = Math.round(subtotalCents * PRICING_CONFIG.tax.gst);

  const lines: EstimateLine[] = [
    {
      key: "cleaning",
      label: "Cleaning",
      detail: `${CLEANERS} cleaners · about ${formatDuration(billableMinutes)}`,
      cents: cleaningCents,
    },
  ];
  if (upholsteryCents > 0) {
    lines.push({
      key: "upholstery",
      label: "Upholstery",
      detail: upholsteryParts(furniture).join(" · "),
      cents: upholsteryCents,
    });
  }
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
  if (travelFeeCents > 0) {
    lines.push({
      key: "travel",
      label: "Travel fee",
      detail: CITY_LABELS[details.city],
      cents: travelFeeCents,
    });
  }

  const minimumMinutes = PRICING_CONFIG.minimums.hours * 60;
  return {
    subtotalCents,
    gstCents,
    travelFeeCents,
    totalCents: subtotalCents + gstCents,
    billableHours,
    ...roomsAndExtras(details),
    lines,
    upholsteryPrices: UPHOLSTERY_KINDS.map(({ key, name }) => ({
      key,
      label: `${name} · $${PRICING_CONFIG.furniture[key]}`,
      cents: PRICING_CONFIG.furniture[key] * 100,
    })),
    time: {
      cleaners: CLEANERS,
      workMinutes: workMins,
      perCleanerMinutes: Math.ceil(workMins / CLEANERS),
      billableMinutes,
      atMinimum: workMins / CLEANERS < minimumMinutes,
      minimumMinutes,
      hourlyRateCents: PRICING_CONFIG.hourlyRate.total * 100,
    },
  };
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-CA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export type DurationStyle = "long" | "short" | "compact";

const DURATION_UNITS: Record<
  DurationStyle,
  (unit: "hour" | "minute", n: number) => string
> = {
  long: (unit, n) => `${n} ${unit}${n === 1 ? "" : "s"}`,
  short: (unit, n) => `${n} ${unit === "hour" ? "h" : "min"}`,
  compact: (unit, n) => `${n}${unit === "hour" ? "h" : "m"}`,
};

/** long "3 hours 15 minutes", short "3 h 15 min", compact "3h 15m". */
export function formatDuration(
  minutes: number,
  style: DurationStyle = "short"
): string {
  const unit = DURATION_UNITS[style];
  const total = Math.round(minutes);
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  const parts = [
    hours > 0 && unit("hour", hours),
    rest > 0 && unit("minute", rest),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : unit("minute", 0);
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
