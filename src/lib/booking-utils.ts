import { COMPANY_TIMEZONE } from "@/lib/constants";
import {
  BookingFormData,
  BookingStep,
  CleaningFrequency,
  ServiceType,
} from "@/types/booking";

export const STEP_TITLES = {
  [BookingStep.SERVICE_DETAILS]: "Your home",
  [BookingStep.ADD_ONS]: "Extras",
  [BookingStep.DATE_TIME]: "Pick a day",
  [BookingStep.CONTACT]: "Your details",
  [BookingStep.REVIEW]: "Review",
};

export function isStepComplete(
  step: BookingStep,
  currentStep: BookingStep
): boolean {
  return currentStep > step;
}

// Includes the two values stored before the form offered four choices
// ("regular" and "deep-clean"), so older bookings keep a sensible label.
const SERVICE_TYPE_LABELS: Record<string, string> = {
  [ServiceType.REGULAR]: "Regular cleaning",
  [ServiceType.AIRBNB]: "Airbnb / short-term rental",
  [ServiceType.DEEP_CLEAN]: "Deep cleaning",
  [ServiceType.MOVE_IN_OUT]: "Move-in / move-out",
};

export const getServiceTypeLabel = (serviceType: string): string =>
  SERVICE_TYPE_LABELS[serviceType] ?? "Cleaning service";

export const FREQUENCY_LABELS: Record<CleaningFrequency, string> = {
  [CleaningFrequency.ONE_TIME]: "Just this once",
  [CleaningFrequency.WEEKLY]: "Weekly",
  [CleaningFrequency.BIWEEKLY]: "Every 2 weeks",
  [CleaningFrequency.MONTHLY]: "Monthly",
};

// Only these services lead naturally into regular visits.
export const supportsFrequency = (serviceType: ServiceType): boolean =>
  serviceType === ServiceType.REGULAR || serviceType === ServiceType.DEEP_CLEAN;

// The frequency the customer asked for, or null when it doesn't apply
// (one-time, or a service type that has no repeat option).
export function getRecurringFrequency(
  formData: Pick<BookingFormData, "serviceType" | "frequency">
): CleaningFrequency | null {
  if (!supportsFrequency(formData.serviceType)) return null;
  return !formData.frequency ||
    formData.frequency === CleaningFrequency.ONE_TIME
    ? null
    : formData.frequency;
}

// The frequency is also stored in its own column. It is repeated as the first
// line of the booking notes so the admin email, the customer email and the
// admin dashboard show it without separate rendering.
export function buildBookingNotes(
  formData: Pick<
    BookingFormData,
    "serviceType" | "frequency" | "additionalNotes"
  >
): string | null {
  const recurring = getRecurringFrequency(formData);
  const parts = [
    recurring &&
      `Would like regular visits: ${FREQUENCY_LABELS[recurring].toLowerCase()}.`,
    formData.additionalNotes.trim(),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : null;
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

/**
 * Bookable days: tomorrow through three months out, Monday to Saturday.
 * Dates are YYYY-MM-DD in the business timezone.
 */
export function isBookableDate(date: string, today = businessDate()) {
  const last = shiftDate(today, (utc) =>
    utc.setUTCMonth(utc.getUTCMonth() + 3)
  );
  const isSunday = new Date(`${date}T00:00:00Z`).getUTCDay() === 0;
  return date >= addDays(today, 1) && date <= last && !isSunday;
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
