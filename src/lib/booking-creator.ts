import { randomUUID } from "node:crypto";
import { BookingSubmission, CleaningFrequency } from "@/types/booking";
import { Booking, BookingInsert } from "@/types/database";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import {
  StoreError,
  countUpcomingBookings,
  createBooking as insertBooking,
  generateCancellationToken,
  markAdminNotified,
  markConfirmationSent,
} from "@/lib/booking-service";
import {
  sendAdminBookingNotification,
  sendBookingConfirmation,
} from "@/lib/email-service";
import { bookingSubmissionSchema } from "@/lib/validation";
import {
  buildBookingNotes,
  getRecurringFrequency,
  isBookableDate,
} from "@/lib/booking-utils";

const MAX_UPCOMING_BOOKINGS_PER_CUSTOMER = 3;
const TOKEN_ATTEMPTS = 3;

type BookingSuccess = {
  success: true;
  booking: Pick<Booking, "id" | "booking_date" | "cancellation_token">;
  estimatedTotal: number;
  billableHours: number;
};

type BookingFailure = {
  success: false;
  status: number;
  error: string;
  details?: string;
};

type BookingResult = BookingSuccess | BookingFailure;

const reject = (error: string, details?: string): BookingFailure => ({
  success: false,
  status: 400,
  error,
  details,
});

/** A bot filled the hidden field: look like success, store and send nothing. */
function pretendToBook(): BookingSuccess {
  return {
    success: true,
    booking: {
      id: randomUUID(),
      booking_date: "",
      cancellation_token: generateCancellationToken(),
    },
    estimatedTotal: 0,
    billableHours: 0,
  };
}

function isFilled(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== "";
}

async function insertWithFreshToken(
  insert: Omit<BookingInsert, "cancellation_token">
): Promise<Booking> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await insertBooking({
        ...insert,
        cancellation_token: generateCancellationToken(),
      });
    } catch (error) {
      const tokenClash =
        error instanceof StoreError &&
        error.code === "23505" &&
        error.details?.includes("cancellation_token");
      if (!tokenClash || attempt >= TOKEN_ATTEMPTS) throw error;
    }
  }
}

function describeRejection(error: unknown): BookingFailure | null {
  if (!(error instanceof StoreError)) return null;
  if (error.code === "CF001" || error.code === "CF002") {
    return reject("This date is fully booked. Please select another date.");
  }
  if (
    error.code === "23505" &&
    error.details?.includes("idx_bookings_one_active_per_email_date")
  ) {
    return reject(
      "A booking for this email already exists on that date. Check your confirmation email or text us to make changes."
    );
  }
  return null;
}

export async function createBooking(
  submission: BookingSubmission
): Promise<BookingResult> {
  if (isFilled((submission as { website?: unknown }).website)) {
    return pretendToBook();
  }

  const parsed = bookingSubmissionSchema.safeParse(submission);
  if (!parsed.success) {
    return reject(
      "Invalid booking details.",
      parsed.error.issues.map((issue) => issue.message).join("; ")
    );
  }

  const {
    selectedDate: bookingDate,
    website: _website,
    ...formData
  } = parsed.data;

  if (!isBookableDate(bookingDate)) {
    return reject("That date isn't available. Please select another date.");
  }

  const upcoming = await countUpcomingBookings(formData.email, formData.phone);
  if (
    upcoming.byEmail >= MAX_UPCOMING_BOOKINGS_PER_CUSTOMER ||
    upcoming.byPhone >= MAX_UPCOMING_BOOKINGS_PER_CUSTOMER
  ) {
    return reject(
      `You already have ${MAX_UPCOMING_BOOKINGS_PER_CUSTOMER} upcoming bookings. Please text us to book more.`
    );
  }

  const pricing = calculateBookingPrice(formData);

  const bookingInsert: Omit<BookingInsert, "cancellation_token"> = {
    booking_date: bookingDate,
    status: "active",

    service_type: formData.serviceType,
    square_footage: formData.squareFootage,
    bedrooms: formData.bedrooms,
    bathrooms: formData.bathrooms,
    kitchens: formData.kitchens,
    windows: formData.windows,
    pet_hair_level: formData.petHairLevel,
    frequency: getRecurringFrequency(formData) ?? CleaningFrequency.ONE_TIME,

    has_basement: formData.hasBasement,
    has_laundry_room: formData.hasLaundryRoom,
    staircases: formData.staircases,
    blinds_windows: formData.blindsWindows,
    bedsheet_changes: formData.bedsheetChanges,

    clean_fridge: formData.cleanFridge,
    clean_oven: formData.cleanOven,

    furniture_cleaning: formData.furnitureCleaning,

    customer_name: formData.name,
    customer_email: formData.email,
    customer_phone: formData.phone,
    customer_address: formData.address,
    city: formData.city,
    parking_instructions: formData.parking || null,
    access_details: formData.accessDetails || null,
    additional_notes: buildBookingNotes(formData),

    estimated_subtotal_cents: pricing.subtotalCents,
    travel_fee_cents: pricing.travelFeeCents,
    gst_cents: pricing.gstCents,
    estimated_total_cents: pricing.totalCents,
    billable_hours: pricing.billableHours,
  };

  let booking: Booking;
  try {
    booking = await insertWithFreshToken(bookingInsert);
  } catch (error) {
    const rejection = describeRejection(error);
    if (rejection) return rejection;
    throw error;
  }

  try {
    await sendBookingConfirmation(booking);
    await markConfirmationSent(booking.id);
  } catch (error) {
    console.error(
      "[Booking Creator] Confirmation email not sent for booking:",
      booking.id,
      error
    );
  }

  try {
    await sendAdminBookingNotification(booking);
    await markAdminNotified(booking.id);
  } catch (error) {
    console.error(
      "[Booking Creator] Admin notification not sent for booking:",
      booking.id,
      error
    );
  }

  return {
    success: true,
    booking: {
      id: booking.id,
      booking_date: booking.booking_date,
      cancellation_token: booking.cancellation_token,
    },
    estimatedTotal: pricing.subtotal,
    billableHours: pricing.billableHours,
  };
}
