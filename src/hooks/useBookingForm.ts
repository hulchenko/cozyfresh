import { useState, useCallback } from "react";
import {
  BookingFormData,
  ServiceType,
  CleaningFrequency,
  FridgeCondition,
  PetHairLevel,
  FormErrors,
} from "@/types/booking";
import { bookingFormValidator, zodErrorsToFormErrors } from "@/lib/validation";
import { DEFAULT_START_HOUR } from "@/lib/constants";
import { HOME_SIZE_OPTIONS } from "@/lib/pricing-config";

// Everything the customer can leave alone is already filled in, so an
// untouched form still prices a typical home.
const INITIAL_FORM_DATA: BookingFormData = {
  serviceType: ServiceType.REGULAR,
  frequency: CleaningFrequency.ONE_TIME,
  startHour: DEFAULT_START_HOUR,
  squareFootage: HOME_SIZE_OPTIONS[0].squareFootage,
  bedrooms: 2,
  bathrooms: 1,
  mainFloor: [],
  mainFloorChoice: null,
  customServiceDescription: "",
  customServiceMinutes: 0,
  windows: 0,
  petHairLevel: PetHairLevel.NONE,
  hasBasement: false,
  blindsWindows: 0,
  hasLaundryRoom: false,
  staircases: 0,
  bedsheetChanges: 0,
  fridge: FridgeCondition.NONE,
  cleanOven: false,
  furnitureCleaning: {
    oneSeater: 0,
    twoSeater: 0,
    threeSeater: 0,
    chair: 0,
  },
  selectedDate: null,
  name: "",
  email: "",
  phone: "",
  address: "",
  parking: "",
  accessDetails: "",
  additionalNotes: "",
  city: "calgary",
  termsAccepted: false,
};

const ROOM_FIELDS: readonly (keyof BookingFormData)[] = [
  "bedrooms",
  "bathrooms",
  "mainFloor",
];

export type UpdateField = <K extends keyof BookingFormData>(
  field: K,
  value: BookingFormData[K]
) => void;

export function useBookingForm() {
  const [formData, setFormData] = useState<BookingFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FormErrors>({});

  const clearErrors = useCallback((...keys: string[]) => {
    setErrors((prev) => {
      if (!keys.some((key) => key in prev)) return prev;
      return Object.fromEntries(
        Object.entries(prev).filter(([key]) => !keys.includes(key))
      );
    });
  }, []);

  const updateField: UpdateField = useCallback(
    (field, value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      clearErrors(
        ...(ROOM_FIELDS.includes(field) ? [field, "rooms"] : [field])
      );
    },
    [clearErrors]
  );

  /** Returns the errors it found, so the caller can scroll to the first one. */
  const validate = useCallback((data: BookingFormData): FormErrors => {
    const result = bookingFormValidator.safeParse(data);
    const found = result.success ? {} : zodErrorsToFormErrors(result.error);
    setErrors(found);
    return found;
  }, []);

  return { formData, errors, updateField, clearErrors, validate };
}
