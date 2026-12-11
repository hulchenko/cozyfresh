import { upholsteryParts } from "@/lib/booking-wording";
import { pickedExtras, type ExtrasInput } from "@/lib/picked-extras";
import type { BookingFormData } from "@/types/booking";

/** How many optional extras the customer has picked (shown on the "Anything extra?" button). */
export function countExtras(
  data: ExtrasInput & Pick<BookingFormData, "furnitureCleaning">
): number {
  return (
    pickedExtras(data, "count").length +
    upholsteryParts(data.furnitureCleaning).length
  );
}

/** How many of the optional notes fields are filled in. */
export function countNotes(
  data: Pick<BookingFormData, "parking" | "accessDetails" | "additionalNotes">
): number {
  return [data.parking, data.accessDetails, data.additionalNotes].filter(
    (value) => value.trim() !== ""
  ).length;
}
