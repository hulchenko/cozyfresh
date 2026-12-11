import { pickedExtras } from "@/lib/picked-extras";
import type { BookingFormData } from "@/types/booking";

type Extras = Pick<
  BookingFormData,
  | "petHairLevel"
  | "hasBasement"
  | "hasLaundryRoom"
  | "fridge"
  | "cleanOven"
  | "customServiceMinutes"
  | "windows"
  | "blindsWindows"
  | "bedsheetChanges"
  | "staircases"
  | "furnitureCleaning"
>;

/** How many optional extras the customer has picked (shown on the "Anything extra?" button). */
export function countExtras(data: Extras): number {
  return pickedExtras(data, "count").length;
}

/** How many of the optional notes fields are filled in. */
export function countNotes(
  data: Pick<BookingFormData, "parking" | "accessDetails" | "additionalNotes">
): number {
  return [data.parking, data.accessDetails, data.additionalNotes].filter(
    (value) => value.trim() !== ""
  ).length;
}
