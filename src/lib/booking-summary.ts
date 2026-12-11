import { formatDate } from "@/lib/business-calendar";
import {
  FREQUENCY_LABELS,
  counted,
  formatStartHour,
  getServiceTypeLabel,
  mainFloorValue,
  notesWithoutVisitLine,
} from "@/lib/booking-wording";
import { pickedExtras, type PickedExtra } from "@/lib/picked-extras";
import { formatDuration } from "@/lib/estimate-view";
import { formatCents, storedEstimate } from "@/lib/pricing-calculator";
import { formatHomeSize } from "@/lib/pricing-config";
import { CleaningFrequency } from "@/types/booking";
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

export interface EstimateCell {
  label: string;
  value: string;
  total?: boolean;
}

export interface BookingSummary {
  visit: SummaryGroup;
  cleaning: SummaryGroup;
  instructions: SummaryGroup;
  estimate: { time: string; cells: EstimateCell[] };
}

/**
 * What a booking says, in four groups with one wording. The emails, the admin
 * card and the thank-you page all draw from this, so none of them can word a
 * value differently from the others.
 */
export function summarizeBooking(booking: Booking): BookingSummary {
  const recurring = booking.frequency !== CleaningFrequency.ONE_TIME;
  const visit: SummaryRow[] = [
    {
      label: "Date",
      lines: [formatDate(booking.booking_date, "long")],
      emphasis: true,
    },
    {
      label: "Start time",
      lines: [formatStartHour(booking.start_hour)],
      emphasis: true,
    },
    { label: "Address", lines: [booking.customer_address] },
    {
      label: "Repeat",
      lines: [
        FREQUENCY_LABELS[booking.frequency as CleaningFrequency] ??
          booking.frequency,
      ],
      ...(recurring && { emphasis: true }),
    },
  ];

  const rooms = [
    booking.bedrooms > 0 && counted(booking.bedrooms, "bedroom"),
    booking.bathrooms > 0 && counted(booking.bathrooms, "bathroom"),
  ].filter(Boolean) as string[];

  const extras = pickedExtras({
    petHairLevel: booking.pet_hair_level,
    hasBasement: booking.has_basement,
    hasLaundryRoom: booking.has_laundry_room,
    windows: booking.windows,
    staircases: booking.staircases,
    blindsWindows: booking.blinds_windows,
    bedsheetChanges: booking.bedsheet_changes,
    fridge: booking.fridge,
    cleanOven: booking.clean_oven,
    customServiceDescription: booking.custom_service_description,
    customServiceMinutes: booking.custom_service_minutes,
    furniture: booking.furniture_cleaning,
  });
  const textOf = (kind: PickedExtra["kind"]) =>
    extras.filter((extra) => extra.kind === kind).map((extra) => extra.text);

  const cleaning: SummaryRow[] = [
    {
      label: "Service",
      lines: [
        `${getServiceTypeLabel(booking.service_type)}, ${formatHomeSize(booking.square_footage)}`,
      ],
    },
    ...(rooms.length > 0
      ? [{ label: "Rooms", lines: [rooms.join(", ")] }]
      : []),
    ...optional("Main floor", mainFloorValue(booking.main_floor)),
    ...optional("Extras", textOf("extra").join(", ")),
    ...optional("Upholstery", textOf("upholstery").join(", ")),
    ...optional("Custom", textOf("custom")[0] ?? null),
  ];

  const arrival = [
    booking.parking_instructions && `Parking: ${booking.parking_instructions}`,
    booking.access_details && `Access: ${booking.access_details}`,
  ].filter(Boolean) as string[];
  const notes = notesWithoutVisitLine(
    booking.additional_notes,
    booking.frequency
  );
  const instructions: SummaryRow[] = [
    ...(arrival.length > 0 ? [{ label: "Arrival", lines: arrival }] : []),
    ...optional("Notes", notes),
  ];

  const money = storedEstimate(booking);
  return {
    visit: { title: "Visit", rows: visit },
    cleaning: { title: "Cleaning", rows: cleaning },
    instructions: { title: "Instructions", rows: instructions },
    estimate: {
      time: `About ${formatDuration(Math.round(booking.billable_hours * 60))}`,
      cells: [
        { label: "Before GST", value: formatCents(money.subtotalCents) },
        ...(money.travelFeeCents > 0
          ? [{ label: "Travel fee", value: formatCents(money.travelFeeCents) }]
          : []),
        { label: "GST (5%)", value: formatCents(money.gstCents) },
        { label: "Total", value: formatCents(money.totalCents), total: true },
      ],
    },
  };
}

function optional(label: string, value: string | null): SummaryRow[] {
  return value ? [{ label, lines: [value] }] : [];
}
