import { BookingSubmission, CleaningFrequency } from "@/types/booking";
import { Booking, BookingInsert } from "@/types/database";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import {
  createBooking as insertBooking,
  generateCancellationToken,
  getAvailability,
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

export async function createBooking(
  submission: BookingSubmission
): Promise<BookingResult> {
  const parsed = bookingSubmissionSchema.safeParse(submission);
  if (!parsed.success) {
    return {
      success: false,
      status: 400,
      error: "Invalid booking details.",
      details: parsed.error.issues.map((issue) => issue.message).join("; "),
    };
  }

  const { selectedDate: bookingDate, ...formData } = parsed.data;

  if (!isBookableDate(bookingDate)) {
    return {
      success: false,
      status: 400,
      error: "That date isn't available. Please select another date.",
    };
  }

  const fullyBooked = (await getAvailability())[bookingDate]?.full ?? false;
  if (fullyBooked) {
    return {
      success: false,
      status: 400,
      error: "This date is fully booked. Please select another date.",
    };
  }

  const pricing = calculateBookingPrice(formData);
  const cancellationToken = generateCancellationToken();

  const bookingInsert: BookingInsert = {
    booking_date: bookingDate,
    status: "active",
    cancellation_token: cancellationToken,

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
    parking_instructions: formData.parking || null,
    access_details: formData.accessDetails || null,
    additional_notes: buildBookingNotes(formData),

    estimated_subtotal: pricing.subtotal,
    billable_hours: pricing.billableHours,
  };

  const booking = await insertBooking(bookingInsert);

  try {
    await sendBookingConfirmation(booking);
  } catch (error) {
    console.error(
      "[Booking Creator] Failed to send confirmation email:",
      error
    );
  }

  try {
    await sendAdminBookingNotification(booking);
  } catch (error) {
    console.error(
      "[Booking Creator] Failed to send admin notification:",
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
