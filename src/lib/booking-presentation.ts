import { formatDate } from "@/lib/business-calendar";
import {
  FREQUENCY_LABELS,
  counted,
  formatStartHour,
  getServiceTypeLabel,
  mainFloorValue,
  notesWithoutVisitLine,
  upholsteryParts,
} from "@/lib/booking-wording";
import { pickedExtras, type ExtrasInput } from "@/lib/picked-extras";
import { formatCents, formatDuration, storedEstimate } from "@/lib/estimate";
import { PRICING_CONFIG, formatHomeSize } from "@/lib/pricing-config";
import { CleaningFrequency, type BookingDetails } from "@/types/booking";
import type { Booking } from "@/types/database";

/** One labelled row; a value of several lines shows one line under the other. */
export interface SummaryRow {
  label: string;
  lines: string[];
  /** Shown in bold: what the reader should not miss. */
  emphasis?: boolean;
}

export interface SummaryGroup {
  title: string;
  rows: SummaryRow[];
}

export interface PriceLine {
  label: string;
  value: string;
  total?: boolean;
}

export interface VisitDetails {
  /** The booking date as YYYY-MM-DD, so each caller picks its date format. */
  date: string;
  startTime: string;
  address: string;
  /** Null for a single visit. */
  repeat: string | null;
}

export interface CleaningList {
  service: string;
  rooms: string[];
  mainFloor: string | null;
  extras: string[];
  upholstery: string[];
  custom: string | null;
}

export interface Instructions {
  arrival: string[];
  notes: string | null;
}

export interface PriceBreakdown {
  time: string;
  beforeGst: string;
  lines: PriceLine[];
}

export interface BookingPresentation {
  visit: VisitDetails;
  cleaning: CleaningList;
  instructions: Instructions;
  price: PriceBreakdown;
  /** The same values laid out as rows, for the emails and the admin pages. */
  groups: {
    visit: SummaryGroup;
    visitWithoutRepeat: SummaryGroup;
    cleaning: SummaryGroup;
    instructions: SummaryGroup;
  };
}

type CleaningInput = ExtrasInput &
  Pick<
    BookingDetails,
    | "bedrooms"
    | "bathrooms"
    | "squareFootage"
    | "furnitureCleaning"
    | "customServiceDescription"
  > & { serviceType: string; mainFloor: readonly string[] };

/**
 * What a booking says, in one wording. The emails, the admin pages and the
 * thank-you page all draw from this, so none of them can word a value
 * differently from the others.
 */
export function describeBooking(booking: Booking): BookingPresentation {
  const recurring = booking.frequency !== CleaningFrequency.ONE_TIME;
  const visit: VisitDetails = {
    date: booking.booking_date,
    startTime: formatStartHour(booking.start_hour),
    address: booking.customer_address,
    repeat: recurring
      ? (FREQUENCY_LABELS[booking.frequency as CleaningFrequency] ??
        booking.frequency)
      : null,
  };

  const cleaning = describeCleaning({
    serviceType: booking.service_type,
    squareFootage: booking.square_footage,
    bedrooms: booking.bedrooms,
    bathrooms: booking.bathrooms,
    mainFloor: booking.main_floor,
    furnitureCleaning: booking.furniture_cleaning,
    customServiceDescription: booking.custom_service_description,
    customServiceMinutes: booking.custom_service_minutes,
    petHairLevel: booking.pet_hair_level,
    hasBasement: booking.has_basement,
    hasLaundryRoom: booking.has_laundry_room,
    windows: booking.windows,
    staircases: booking.staircases,
    blindsWindows: booking.blinds_windows,
    bedsheetChanges: booking.bedsheet_changes,
    fridge: booking.fridge,
    cleanOven: booking.clean_oven,
  });

  const instructions: Instructions = {
    arrival: [
      booking.parking_instructions &&
        `Parking: ${booking.parking_instructions}`,
      booking.access_details && `Access: ${booking.access_details}`,
    ].filter(Boolean) as string[],
    notes:
      notesWithoutVisitLine(booking.additional_notes, booking.frequency) ||
      null,
  };

  const money = storedEstimate(booking);
  const beforeGst = formatCents(money.subtotalCents);
  const price: PriceBreakdown = {
    time: `About ${formatDuration(Math.round(booking.billable_hours * 60))}`,
    beforeGst,
    lines: [
      { label: "Before GST", value: beforeGst },
      ...(money.travelFeeCents > 0
        ? [{ label: "Travel fee", value: formatCents(money.travelFeeCents) }]
        : []),
      {
        label: `GST (${Number((PRICING_CONFIG.tax.gst * 100).toFixed(2))}%)`,
        value: formatCents(money.gstCents),
      },
      { label: "Total", value: formatCents(money.totalCents), total: true },
    ],
  };

  const visitRows = (withRepeat: boolean): SummaryGroup => ({
    title: "Visit",
    rows: [
      {
        label: "Date",
        lines: [formatDate(visit.date, "long")],
        emphasis: true,
      },
      { label: "Start time", lines: [visit.startTime], emphasis: true },
      { label: "Address", lines: [visit.address] },
      ...(withRepeat
        ? [
            {
              label: "Repeat",
              lines: [
                visit.repeat ?? FREQUENCY_LABELS[CleaningFrequency.ONE_TIME],
              ],
              ...(visit.repeat && { emphasis: true }),
            },
          ]
        : []),
    ],
  });

  return {
    visit,
    cleaning,
    instructions,
    price,
    groups: {
      visit: visitRows(true),
      visitWithoutRepeat: visitRows(false),
      cleaning: {
        title: "Cleaning",
        rows: [
          { label: "Service", lines: [cleaning.service] },
          ...optional("Rooms", cleaning.rooms.join(", ")),
          ...optional("Main floor", cleaning.mainFloor),
          ...optional("Extras", cleaning.extras.join(", ")),
          ...optional("Upholstery", cleaning.upholstery.join(", ")),
          ...optional("Custom", cleaning.custom),
        ],
      },
      instructions: {
        title: "Instructions",
        rows: [
          ...(instructions.arrival.length > 0
            ? [{ label: "Arrival", lines: instructions.arrival }]
            : []),
          ...optional("Notes", instructions.notes),
        ],
      },
    },
  };
}

/**
 * The rooms and extras on the live estimate card. Pet hair is left out
 * because the card prices it on its own line, and the extras use the card's
 * own order and shorter wording.
 */
export function estimateChips(details: CleaningInput) {
  const { rooms, mainFloor } = describeCleaning(details);
  return {
    rooms: mainFloor ? [...rooms, `Main floor: ${mainFloor}`] : rooms,
    extras: pickedExtras(details, "estimate"),
  };
}

function describeCleaning(input: CleaningInput): CleaningList {
  return {
    service: `${getServiceTypeLabel(input.serviceType)}, ${formatHomeSize(input.squareFootage)}`,
    rooms: [
      input.bedrooms > 0 && counted(input.bedrooms, "bedroom"),
      input.bathrooms > 0 && counted(input.bathrooms, "bathroom"),
    ].filter(Boolean) as string[],
    mainFloor: mainFloorValue(input.mainFloor),
    extras: pickedExtras(input, "summary"),
    upholstery: upholsteryParts(input.furnitureCleaning),
    custom:
      input.customServiceMinutes > 0
        ? `${input.customServiceDescription} (${formatDuration(input.customServiceMinutes)})`
        : null,
  };
}

function optional(label: string, value: string | null): SummaryRow[] {
  return value ? [{ label, lines: [value] }] : [];
}
