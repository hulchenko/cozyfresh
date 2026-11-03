import {
  CITIES,
  CleaningFrequency,
  FormErrors,
  FridgeCondition,
  MainFloorArea,
  MainFloorChoice,
  PetHairLevel,
  ServiceType,
} from "@/types/booking";
import { DEFAULT_START_HOUR, START_HOURS } from "@/lib/constants";
import { PRICING_CONFIG } from "@/lib/pricing-config";
import { z, ZodError } from "zod";

export const LIMITS = {
  name: 100,
  email: 254,
  phone: 30,
  address: 200,
  note: 500,
  customService: 200,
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
      "Please enter a valid phone number"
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

/**
 * A North American number, with or without +1: ten digits, area code and
 * exchange not starting with 0 or 1, and not one digit repeated.
 * Punctuation is fine; letters (and "ext 5") are not.
 */
export function isValidPhone(phone: string): boolean {
  if (!/^[\d\s().+-]+$/.test(phone)) return false;
  let digits = phone.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits) && !/^(\d)\1{9}$/.test(digits);
}

/** Trims, and turns any run of spaces, tabs and line breaks into one space. */
const tidy = (value: string) => value.trim().replace(/\s+/g, " ");

const trimmed = (max: number, message: string) =>
  z
    .string()
    .max(max, message)
    .transform((value) => value.trim());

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

// Booking form validation — single source of truth for both the form's UI
// errors and BookingCreator's server-side entry-point gate.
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
  // Defaults so a page loaded before this field existed can still submit.
  startHour: z
    .number()
    .refine(
      (hour) => START_HOURS.some((allowed) => allowed === hour),
      "Please choose a start time"
    )
    .default(DEFAULT_START_HOUR),
  squareFootage: z.number().int().min(1, "Please choose your home size"),
  bedrooms: z.number().int().min(0).max(20),
  bathrooms: z.number().int().min(0).max(20),
  mainFloor: z
    .array(z.nativeEnum(MainFloorArea))
    .refine(
      (areas) => new Set(areas).size === areas.length,
      "Each main floor area can only be picked once"
    ),
  windows: z.number().int().min(0).max(50),
  petHairLevel: z.nativeEnum(PetHairLevel, {
    errorMap: () => ({ message: "Please select pet hair level" }),
  }),

  hasBasement: z.boolean(),
  blindsWindows: z.number().int().min(0).max(50),
  hasLaundryRoom: z.boolean(),
  staircases: z.number().int().min(0).max(10),
  bedsheetChanges: z.number().int().min(0).max(20),

  fridge: z.nativeEnum(FridgeCondition, {
    errorMap: () => ({ message: "Please choose how full the fridge is" }),
  }),
  cleanOven: z.boolean(),

  // Defaults so a page loaded before these fields existed can still submit.
  customServiceDescription: z
    .string()
    .max(
      LIMITS.customService,
      `Keep this under ${LIMITS.customService} characters`
    )
    .transform(tidy)
    .default(""),
  customServiceMinutes: z
    .number()
    .int()
    .min(0)
    .max(PRICING_CONFIG.customService.maxMinutes)
    .refine(
      (minutes) => minutes % PRICING_CONFIG.customService.stepMinutes === 0,
      `The time moves in steps of ${PRICING_CONFIG.customService.stepMinutes} minutes`
    )
    .default(0),

  furnitureCleaning: furnitureCleaningSchema,

  selectedDate: selectedDateSchema,

  city: z.enum(CITIES, {
    errorMap: () => ({ message: "Please select your city" }),
  }),

  name: z
    .string()
    .max(LIMITS.name, `Name must be at most ${LIMITS.name} characters`)
    .transform(tidy)
    .pipe(
      z
        .string()
        .min(2, "Please enter your full name")
        .regex(/\p{L}/u, "Please enter your full name")
    ),
  email: emailField("Please enter a valid email address"),
  phone: trimmed(LIMITS.phone, "Phone number is too long").pipe(
    z.string().refine(isValidPhone, "Please enter a valid phone number")
  ),
  // Only the basic shape of a street address: some letters and a number.
  address: z
    .string()
    .max(LIMITS.address, `Address must be at most ${LIMITS.address} characters`)
    .transform(tidy)
    .pipe(
      z
        .string()
        .refine((s) => s.length >= 5 && /\d/.test(s) && /\p{L}/u.test(s), {
          message: "Please enter your street address, like 123 Main St SW",
        })
    ),
  parking: trimmed(LIMITS.note, `Keep this under ${LIMITS.note} characters`),
  accessDetails: trimmed(
    LIMITS.note,
    `Keep this under ${LIMITS.note} characters`
  ),
  additionalNotes: trimmed(
    LIMITS.note,
    `Keep this under ${LIMITS.note} characters`
  ),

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
    mainFloor,
  }: { bedrooms: number; bathrooms: number; mainFloor: MainFloorArea[] },
  ctx: z.RefinementCtx
) => {
  if (bedrooms + bathrooms + mainFloor.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["rooms"],
      message: "Please add at least one bedroom, bathroom or main floor area",
    });
  }
};

/** What a half-filled custom service is missing; null when it is empty or complete. */
export function customServiceProblem(data: {
  customServiceDescription: string;
  customServiceMinutes: number;
}): {
  field: "customServiceDescription" | "customServiceMinutes";
  message: string;
} | null {
  const hasDescription = data.customServiceDescription.trim() !== "";
  const hasTime = data.customServiceMinutes > 0;
  if (hasDescription && !hasTime) {
    return { field: "customServiceMinutes", message: "Add how long it takes" };
  }
  if (hasTime && !hasDescription) {
    return { field: "customServiceDescription", message: "Describe the task" };
  }
  return null;
}

const requireCompleteCustomService = (
  data: { customServiceDescription: string; customServiceMinutes: number },
  ctx: z.RefinementCtx
) => {
  const problem = customServiceProblem(data);
  if (problem) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [problem.field],
      message: problem.message,
    });
  }
};

// The server receives the date as a plain YYYY-MM-DD string.
export const bookingSubmissionSchema = bookingFormSchema
  .extend({
    selectedDate: z.string().refine(isCalendarDate, "Please select a date"),
  })
  .superRefine(requireOneRoom)
  .superRefine(requireCompleteCustomService);

/** What the booking form checks before it sends. */
export const bookingFormValidator = bookingFormSchema
  .extend({
    mainFloorChoice: z.nativeEnum(MainFloorChoice, {
      errorMap: () => ({
        message: "Please choose an option for the main floor",
      }),
    }),
  })
  .superRefine(requireOneRoom)
  .superRefine(requireCompleteCustomService);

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
