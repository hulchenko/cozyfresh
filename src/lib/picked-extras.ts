import { counted, fridgeLabel, upholsteryParts } from "@/lib/booking-wording";
import type { Booking } from "@/types/database";

export interface ExtrasInput {
  petHairLevel: string;
  hasBasement: boolean;
  hasLaundryRoom: boolean;
  windows: number;
  staircases: number;
  blindsWindows: number;
  bedsheetChanges: number;
  fridge: string;
  cleanOven: boolean;
  customServiceMinutes: number;
  furnitureCleaning?: Parameters<typeof upholsteryParts>[0] | null;
}

/**
 * Where the list is shown. The summary and the estimate each show part of the
 * Extras in their own order, because pet hair, upholstery and the custom
 * service have rows of their own there. "count" is every Extra picked.
 */
export type ExtrasView = "summary" | "estimate" | "count";

interface Extra {
  label: (details: ExtrasInput, view: ExtrasView) => string | false | null;
  /** The place in each view that shows this Extra; absent where it is not shown. */
  summary?: number;
  estimate?: number;
}

const capitalised = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

const EXTRAS: Extra[] = [
  {
    label: (d) =>
      d.petHairLevel !== "none" && `${capitalised(d.petHairLevel)} pet hair`,
    summary: 1,
  },
  {
    label: (d) => d.hasBasement && "Basement",
    summary: 2,
    estimate: 2,
  },
  {
    label: (d) => d.hasLaundryRoom && "Laundry room",
    summary: 3,
    estimate: 1,
  },
  {
    label: (d) => d.windows > 0 && counted(d.windows, "window"),
    summary: 4,
    estimate: 9,
  },
  {
    label: (d) => d.staircases > 0 && counted(d.staircases, "staircase"),
    summary: 5,
    estimate: 3,
  },
  {
    label: (d, view) =>
      d.blindsWindows > 0 &&
      `Blinds ${view === "estimate" ? "·" : "on"} ${counted(d.blindsWindows, "window")}`,
    summary: 6,
    estimate: 7,
  },
  {
    label: (d) =>
      d.bedsheetChanges > 0 && counted(d.bedsheetChanges, "bedsheet change"),
    summary: 7,
    estimate: 8,
  },
  { label: (d) => fridgeLabel(d.fridge), summary: 8, estimate: 4 },
  { label: (d) => d.cleanOven && "Oven", summary: 9, estimate: 5 },
  { label: (d) => d.customServiceMinutes > 0 && "Custom service", estimate: 6 },
];

/** The Extras the customer picked, worded once for every place that shows them. */
export function pickedExtras(details: ExtrasInput, view: ExtrasView): string[] {
  const shown =
    view === "count" ? EXTRAS : EXTRAS.filter((extra) => extra[view]);
  const ordered =
    view === "count"
      ? shown
      : [...shown].sort((a, b) => (a[view] ?? 0) - (b[view] ?? 0));
  const labels = ordered
    .map((extra) => extra.label(details, view))
    .filter((label): label is string => !!label);
  return view === "count"
    ? [
        ...labels,
        ...(details.furnitureCleaning
          ? upholsteryParts(details.furnitureCleaning)
          : []),
      ]
    : labels;
}

export const extrasOfBooking = (booking: Booking): ExtrasInput => ({
  petHairLevel: booking.pet_hair_level,
  hasBasement: booking.has_basement,
  hasLaundryRoom: booking.has_laundry_room,
  windows: booking.windows,
  staircases: booking.staircases,
  blindsWindows: booking.blinds_windows,
  bedsheetChanges: booking.bedsheet_changes,
  fridge: booking.fridge,
  cleanOven: booking.clean_oven,
  customServiceMinutes: booking.custom_service_minutes,
  furnitureCleaning: booking.furniture_cleaning,
});
