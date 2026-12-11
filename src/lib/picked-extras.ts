import { counted, fridgeLabel } from "@/lib/booking-wording";
import type { BookingDetails } from "@/types/booking";
import type { Booking } from "@/types/database";

export type ExtrasInput = Pick<
  BookingDetails,
  | "hasBasement"
  | "hasLaundryRoom"
  | "windows"
  | "staircases"
  | "blindsWindows"
  | "bedsheetChanges"
  | "cleanOven"
  | "customServiceMinutes"
> & { petHairLevel: string; fridge: string };

/**
 * The summary and the estimate list the Extras in different orders, and the
 * summary leaves out the custom service. "count" is every Extra picked.
 */
export type ExtrasView = "summary" | "estimate" | "count";

type Label = string | false | null;

const LABELS = {
  petHair: (d) =>
    d.petHairLevel !== "none" &&
    `${d.petHairLevel[0].toUpperCase()}${d.petHairLevel.slice(1)} pet hair`,
  basement: (d) => d.hasBasement && "Basement",
  laundryRoom: (d) => d.hasLaundryRoom && "Laundry room",
  windows: (d) => d.windows > 0 && counted(d.windows, "window"),
  staircases: (d) => d.staircases > 0 && counted(d.staircases, "staircase"),
  blinds: (d, view) =>
    d.blindsWindows > 0 &&
    `Blinds ${view === "estimate" ? "·" : "on"} ${counted(d.blindsWindows, "window")}`,
  bedsheets: (d) =>
    d.bedsheetChanges > 0 && counted(d.bedsheetChanges, "bedsheet change"),
  fridge: (d) => fridgeLabel(d.fridge),
  oven: (d) => d.cleanOven && "Oven",
  customService: (d) => d.customServiceMinutes > 0 && "Custom service",
} satisfies Record<string, (d: ExtrasInput, view: ExtrasView) => Label>;

type ExtraKey = keyof typeof LABELS;

const ORDER: Record<ExtrasView, ExtraKey[]> = {
  summary: [
    "petHair",
    "basement",
    "laundryRoom",
    "windows",
    "staircases",
    "blinds",
    "bedsheets",
    "fridge",
    "oven",
  ],
  estimate: [
    "laundryRoom",
    "basement",
    "staircases",
    "fridge",
    "oven",
    "customService",
    "blinds",
    "bedsheets",
    "windows",
  ],
  count: Object.keys(LABELS) as ExtraKey[],
};

export function pickedExtras(details: ExtrasInput, view: ExtrasView): string[] {
  return ORDER[view]
    .map((key) => LABELS[key](details, view))
    .filter((label): label is string => !!label);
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
});
