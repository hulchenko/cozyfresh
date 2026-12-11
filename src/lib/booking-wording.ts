import {
  BookingFormData,
  CleaningFrequency,
  FridgeCondition,
  MainFloorArea,
  ServiceType,
} from "@/types/booking";

const SERVICE_TYPE_LABELS: Record<string, string> = {
  [ServiceType.REGULAR]: "Regular cleaning",
  [ServiceType.DEEP_CLEAN]: "Deep cleaning",
};

export const getServiceTypeLabel = (serviceType: string): string =>
  SERVICE_TYPE_LABELS[serviceType] ?? "Cleaning service";

export const FREQUENCY_LABELS: Record<CleaningFrequency, string> = {
  [CleaningFrequency.ONE_TIME]: "Just this once",
  [CleaningFrequency.WEEKLY]: "Weekly",
  [CleaningFrequency.BIWEEKLY]: "Every 2 weeks",
  [CleaningFrequency.MONTHLY]: "Monthly",
};

const FRIDGE_LABELS: Record<
  Exclude<FridgeCondition, FridgeCondition.NONE>,
  string
> = {
  [FridgeCondition.EMPTIED]: "Fridge (emptied out)",
  [FridgeCondition.FULL]: "Fridge (full)",
};

export const MAIN_FLOOR_LABELS: Record<MainFloorArea, string> = {
  [MainFloorArea.KITCHEN]: "Kitchen",
  [MainFloorArea.LIVING_ROOM]: "Living room",
  [MainFloorArea.DINING_ROOM]: "Dining room",
  [MainFloorArea.PANTRY]: "Pantry",
  [MainFloorArea.ENTRANCE_HALLWAYS]: "Entrance and hallways",
};

const MAIN_FLOOR_ORDER = Object.values(MainFloorArea);

/** The areas in the price table's order, whatever order they were picked in. */
export const sortMainFloor = (areas: readonly string[]): MainFloorArea[] =>
  MAIN_FLOOR_ORDER.filter((area) => areas.includes(area));

export function mainFloorValue(areas: readonly string[]): string | null {
  const picked = sortMainFloor(areas);
  if (picked.length === 0) return null;
  if (picked.length === MAIN_FLOOR_ORDER.length) return "All areas";
  return picked.map((area) => MAIN_FLOOR_LABELS[area]).join(", ");
}

/** How the fridge is worded to the customer and the cleaner, or null when there is none. */
export function fridgeLabel(fridge: string): string | null {
  return FRIDGE_LABELS[fridge as keyof typeof FRIDGE_LABELS] ?? null;
}

/** "1 × 1-seater", "4 × chairs": each kind of upholstery that was asked for. */
export function upholsteryParts(furniture: {
  oneSeater: number;
  twoSeater: number;
  threeSeater: number;
  chair: number;
}): string[] {
  const kinds: [number, string, string][] = [
    [furniture.oneSeater, "1-seater", "1-seater"],
    [furniture.twoSeater, "2-seater", "2-seater"],
    [furniture.threeSeater, "3-seater", "3-seater"],
    [furniture.chair, "chair", "chairs"],
  ];
  return kinds
    .filter(([count]) => count > 0)
    .map(
      ([count, singular, plural]) =>
        `${count} × ${count === 1 ? singular : plural}`
    );
}

// The frequency the customer asked for, or null for a one-time visit.
export function getRecurringFrequency(
  formData: Pick<BookingFormData, "frequency">
): CleaningFrequency | null {
  return !formData.frequency ||
    formData.frequency === CleaningFrequency.ONE_TIME
    ? null
    : formData.frequency;
}

export const formatStartHour = (hour: number): string => `${hour}:00 AM`;

/** "monthly", "weekly", or "every 2 weeks" when the customer wants repeat visits. */
export function regularVisitValue(frequency: string): string | null {
  if (
    frequency !== CleaningFrequency.WEEKLY &&
    frequency !== CleaningFrequency.BIWEEKLY &&
    frequency !== CleaningFrequency.MONTHLY
  ) {
    return null;
  }
  return FREQUENCY_LABELS[frequency].toLowerCase();
}

// "Would like regular visits: monthly" — shown on its own in emails, and stored
// at the front of the notes so the admin dashboard shows it too.
export function regularVisitLine(frequency: string): string | null {
  const value = regularVisitValue(frequency);
  return value ? `Would like regular visits: ${value}` : null;
}

// The frequency is also stored in its own column. The same sentence is kept at
// the front of the notes for the admin dashboard. Emails peel it back off and
// show it on its own line, so Notes is only what the customer typed.
export function buildBookingNotes(
  formData: Pick<BookingFormData, "frequency" | "additionalNotes">
): string | null {
  const visit = getRecurringFrequency(formData);
  const line = visit ? regularVisitLine(visit) : null;
  const parts = [line && `${line}.`, formData.additionalNotes.trim()].filter(
    Boolean
  );
  return parts.length > 0 ? parts.join(" ") : null;
}

/** The customer's notes, without the visit sentence stored in front of them. */
export function notesWithoutVisitLine(
  notes: string | null,
  frequency: string
): string | null {
  const text = notes?.trim() ?? "";
  if (!text) return null;
  const visit = regularVisitLine(frequency);
  if (!visit) return text;
  const prefix = `${visit}.`;
  if (text === prefix) return null;
  if (text.startsWith(`${prefix} `)) {
    return text.slice(prefix.length).trim() || null;
  }
  return text;
}

export const counted = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;
