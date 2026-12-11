import { pickedExtras } from "@/lib/picked-extras";
import type { BookingFormData } from "@/types/booking";

type Extras = Pick<
  BookingFormData,
  | "petHairLevel"
  | "hasBasement"
  | "hasLaundryRoom"
  | "fridge"
  | "cleanOven"
  | "customServiceDescription"
  | "customServiceMinutes"
  | "windows"
  | "blindsWindows"
  | "bedsheetChanges"
  | "staircases"
  | "furnitureCleaning"
>;

/** How many optional extras the customer has picked (shown on the "Anything extra?" button). */
export function countExtras(data: Extras): number {
  return pickedExtras({
    petHairLevel: data.petHairLevel,
    hasBasement: data.hasBasement,
    hasLaundryRoom: data.hasLaundryRoom,
    windows: data.windows,
    staircases: data.staircases,
    blindsWindows: data.blindsWindows,
    bedsheetChanges: data.bedsheetChanges,
    fridge: data.fridge,
    cleanOven: data.cleanOven,
    customServiceDescription: data.customServiceDescription,
    customServiceMinutes: data.customServiceMinutes,
    furniture: data.furnitureCleaning,
  }).length;
}

/** How many of the optional notes fields are filled in. */
export function countNotes(
  data: Pick<BookingFormData, "parking" | "accessDetails" | "additionalNotes">
): number {
  return [data.parking, data.accessDetails, data.additionalNotes].filter(
    (value) => value.trim() !== ""
  ).length;
}
