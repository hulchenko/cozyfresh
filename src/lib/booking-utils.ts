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
export const SERVICE_TYPE_LABELS: Record<string, string> = {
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
