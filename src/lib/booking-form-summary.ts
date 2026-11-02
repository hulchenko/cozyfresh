import { FridgeCondition, type BookingFormData } from "@/types/booking";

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
  return [
    data.petHairLevel !== "none",
    data.hasBasement,
    data.hasLaundryRoom,
    data.fridge !== FridgeCondition.NONE,
    data.cleanOven,
    data.customServiceMinutes > 0,
    data.windows > 0,
    data.blindsWindows > 0,
    data.bedsheetChanges > 0,
    data.staircases > 0,
    ...Object.values(data.furnitureCleaning).map((n) => n > 0),
  ].filter(Boolean).length;
}

/** How many of the optional notes fields are filled in. */
export function countNotes(
  data: Pick<BookingFormData, "parking" | "accessDetails" | "additionalNotes">
): number {
  return [data.parking, data.accessDetails, data.additionalNotes].filter(
    (value) => value.trim() !== ""
  ).length;
}
