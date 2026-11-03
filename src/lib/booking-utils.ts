import { COMPANY_TIMEZONE } from "@/lib/constants";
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

/** Local calendar date as YYYY-MM-DD (never shifts across timezones). */
export function toDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** The business-timezone calendar date (YYYY-MM-DD) of an instant; today by default. */
export function businessDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: COMPANY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function shiftDate(date: string, shift: (utc: Date) => void): string {
  const utc = new Date(`${date}T00:00:00Z`);
  shift(utc);
  return utc.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return shiftDate(date, (utc) => utc.setUTCDate(utc.getUTCDate() + days));
}

/** Tomorrow stays bookable until this hour (24h clock) in the business timezone. */
const NOTICE_CUTOFF_HOUR = 17;

function businessHour(now: Date): number {
  const hour = new Intl.DateTimeFormat("en-CA", {
    timeZone: COMPANY_TIMEZONE,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return Number(hour);
}

/** `date` plus whole months, clamped to the end of a shorter month (Aug 31 + 3 months = Nov 30). */
function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(day, lastDay));
  return target.toISOString().slice(0, 10);
}

/**
 * Bookable days: tomorrow (until the 5pm notice cutoff) or later, up to three
 * months out, Monday to Saturday. Dates are YYYY-MM-DD in the business timezone.
 */
export function isBookableDate(date: string, now = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const day = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    return false;
  }

  const today = businessDate(now);
  const earliest = addDays(
    today,
    businessHour(now) >= NOTICE_CUTOFF_HOUR ? 2 : 1
  );
  const isSunday = day.getUTCDay() === 0;
  return date >= earliest && date <= addMonths(today, 3) && !isSunday;
}

/** The earliest bookable day that is not unavailable, or null when none is open. */
export function nextAvailableDate(
  unavailableDates: readonly string[],
  now = new Date()
): string | null {
  const today = businessDate(now);
  for (let offset = 1; offset <= 100; offset++) {
    const date = addDays(today, offset);
    if (isBookableDate(date, now) && !unavailableDates.includes(date))
      return date;
  }
  return null;
}

/** "Fri, Nov 14" from a YYYY-MM-DD string, independent of timezone. */
export function formatDayShort(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** A YYYY-MM-DD string as a local midnight Date, the shape the calendar uses. */
export function fromDateString(date: string): Date {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** "Fri, Nov 14, 2026" from a YYYY-MM-DD string, independent of timezone. */
export function formatDateString(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/** "Nov 5" from a YYYY-MM-DD string, independent of timezone. */
export function formatShortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
  });
}

/** "Friday, November 14, 2026" from a YYYY-MM-DD string, independent of timezone. */
export function formatLongDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Offset of the business timezone from UTC at an instant, in minutes. */
function businessOffsetMinutes(at: Date): number {
  const label =
    new Intl.DateTimeFormat("en-US", {
      timeZone: COMPANY_TIMEZONE,
      timeZoneName: "longOffset",
    })
      .formatToParts(at)
      .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const match = label.match(/GMT([+-])(\d{2}):(\d{2})/);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === "-" ? -minutes : minutes;
}

/** The instant a YYYY-MM-DD day starts (00:00) in the business timezone. */
export function businessDayStart(date: string): Date {
  const utcMidnight = new Date(`${date}T00:00:00Z`);
  const first = new Date(
    utcMidnight.getTime() - businessOffsetMinutes(utcMidnight) * 60_000
  );
  return new Date(
    utcMidnight.getTime() - businessOffsetMinutes(first) * 60_000
  );
}

export const counted = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;
