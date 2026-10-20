import {
  BookingStep,
  CITIES,
  CleaningFrequency,
  FormErrors,
  PetHairLevel,
  ServiceType,
} from "@/types/booking";
import { z, ZodError, ZodTypeAny } from "zod";

export const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  address: 200,
  note: 500,
  message: 2000,
} as const;

const emailField = (message: string) =>
  z.string().trim().toLowerCase().max(LIMITS.email, message).email(message);

// Contact form validation schema
export const contactSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(LIMITS.name, `Name must be at most ${LIMITS.name} characters`),
  email: emailField("Invalid email address"),
  phone: z
    .string()
    .trim()
    .max(LIMITS.phone, "Phone number is too long")
    .refine(
      (value) => value === "" || isValidPhone(value),
      "Phone number must be at least 10 digits"
    )
    .optional(),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(
      LIMITS.message,
      `Message must be at most ${LIMITS.message} characters`
    ),
  website: z.string().optional(),
});

function isValidPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.length >= 10;
}

export function formatPhoneNumber(phone: string): string {
  const digitsOnly = phone.replace(/\D/g, "");
  if (digitsOnly.length === 10) {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
  }
  if (digitsOnly.length === 11 && digitsOnly[0] === "1") {
    return `+1 (${digitsOnly.slice(1, 4)}) ${digitsOnly.slice(4, 7)}-${digitsOnly.slice(7)}`;
  }
  return phone;
}

// Booking form validation — single source of truth for both the wizard's
// per-step UI errors and BookingCreator's server-side entry-point gate.
const furnitureCleaningSchema = z.object({
  oneSeater: z.number().int().min(0).max(10),
  twoSeater: z.number().int().min(0).max(10),
  threeSeater: z.number().int().min(0).max(10),
  chair: z.number().int().min(0).max(20),
});

const selectedDateSchema = z.coerce
  .date()
  .nullable()
  .refine((date): date is Date => date !== null, {
    message: "Please select a date",
  });

/** YYYY-MM-DD that exists on the calendar (rejects 2026-02-30 and 2027-02-29). */
function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

const bookingFormSchema = z.object({
  serviceType: z.nativeEnum(ServiceType, {
    errorMap: () => ({ message: "Please select a service type" }),
  }),
  // Defaults so a page loaded before this field existed can still submit.
  frequency: z
    .nativeEnum(CleaningFrequency)
    .default(CleaningFrequency.ONE_TIME),
  squareFootage: z.number().int().min(1, "Please choose your home size"),
  bedrooms: z.number().int().min(0).max(20),
  bathrooms: z.number().int().min(0).max(20),
  kitchens: z.number().int().min(0).max(10),
  windows: z.number().int().min(0).max(50),
  petHairLevel: z.nativeEnum(PetHairLevel, {
    errorMap: () => ({ message: "Please select pet hair level" }),
  }),

  hasBasement: z.boolean(),
  blindsWindows: z.number().int().min(0).max(50),
  hasLaundryRoom: z.boolean(),
  staircases: z.number().int().min(0).max(10),
  bedsheetChanges: z.number().int().min(0).max(20),

  cleanFridge: z.boolean(),
  cleanOven: z.boolean(),

  furnitureCleaning: furnitureCleaningSchema,

  selectedDate: selectedDateSchema,

  city: z.enum(CITIES, {
    errorMap: () => ({ message: "Please select your city" }),
  }),

  name: z
    .string()
    .max(LIMITS.name, `Name must be at most ${LIMITS.name} characters`)
    .refine((s) => s.trim().length >= 2, {
      message: "Please enter your full name",
    }),
  email: emailField("Please enter a valid email address"),
  phone: z
    .string()
    .max(LIMITS.phone, "Phone number is too long")
    .refine(isValidPhone, "Please enter a valid phone number"),
  address: z
    .string()
    .max(LIMITS.address, `Address must be at most ${LIMITS.address} characters`)
    .refine((s) => s.trim().length >= 5, {
      message: "Please enter your property address",
    }),
  parking: z
    .string()
    .max(LIMITS.note, `Keep this under ${LIMITS.note} characters`),
  accessDetails: z
    .string()
    .max(LIMITS.note, `Keep this under ${LIMITS.note} characters`),
  additionalNotes: z
    .string()
    .max(LIMITS.note, `Keep this under ${LIMITS.note} characters`),

  // Hidden field only bots fill in.
  website: z.string().optional(),

  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please accept the terms and conditions" }),
  }),
});

const requireOneRoom = (
  {
    bedrooms,
    bathrooms,
    kitchens,
  }: { bedrooms: number; bathrooms: number; kitchens: number },
  ctx: z.RefinementCtx
) => {
  if (bedrooms + bathrooms + kitchens === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["rooms"],
      message: "Please add at least one bedroom, bathroom or kitchen",
    });
  }
};

// The server receives the date as a plain YYYY-MM-DD string.
export const bookingSubmissionSchema = bookingFormSchema
  .extend({
    selectedDate: z.string().refine(isCalendarDate, "Please select a date"),
  })
  .superRefine(requireOneRoom);

export const stepSchemas: Record<BookingStep, ZodTypeAny> = {
  [BookingStep.SERVICE_DETAILS]: bookingFormSchema
    .pick({
      serviceType: true,
      squareFootage: true,
      bedrooms: true,
      bathrooms: true,
      kitchens: true,
      windows: true,
      petHairLevel: true,
    })
    .superRefine(requireOneRoom),
  [BookingStep.ADD_ONS]: bookingFormSchema.pick({
    hasBasement: true,
    blindsWindows: true,
    hasLaundryRoom: true,
    staircases: true,
    bedsheetChanges: true,
    cleanFridge: true,
    cleanOven: true,
    furnitureCleaning: true,
  }),
  [BookingStep.DATE_TIME]: bookingFormSchema.pick({
    selectedDate: true,
    frequency: true,
  }),
  [BookingStep.CONTACT]: bookingFormSchema.pick({
    city: true,
    name: true,
    email: true,
    phone: true,
    address: true,
  }),
  [BookingStep.REVIEW]: bookingFormSchema.pick({
    termsAccepted: true,
  }),
};

export function zodErrorsToFormErrors(error: ZodError): FormErrors {
  const errors: FormErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
