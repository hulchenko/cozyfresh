import { BookingSubmission, CleaningFrequency } from "@/types/booking";
import { Booking, BookingInsert } from "@/types/database";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import {
  createBooking as insertBooking,
  deleteBooking,
  generateCancellationToken,
  getAvailability,
  updateBookingSquareInvoice,
} from "@/lib/booking-service";
import {
  sendAdminBookingNotification,
  sendBookingConfirmation,
} from "@/lib/email-service";
import {
  createSquareCustomer,
  createSquareInvoiceDraft,
} from "@/lib/square-helpers";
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

  let squareCustomerId: string;
  try {
    const customer = await createSquareCustomer({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
    });
    squareCustomerId = customer.id;
    console.log(
      "[Booking Creator] ✅ Square customer created/found:",
      squareCustomerId
    );
  } catch (error) {
    console.error(
      "[Booking Creator] ❌ Failed to create Square customer:",
      error
    );
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to create Square customer";

    let userMessage =
      "Failed to process booking. Please check your information and try again.";
    if (errorMessage.includes("INVALID_PHONE_NUMBER")) {
      userMessage =
        "Invalid phone number format. Please use a valid phone number (e.g., (403) 555-0123).";
    } else if (errorMessage.includes("INVALID_EMAIL")) {
      userMessage =
        "Invalid email address. Please check your email and try again.";
    }

    return {
      success: false,
      status: 400,
      error: userMessage,
      details: errorMessage,
    };
  }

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

    square_customer_id: squareCustomerId || null,
  };

  const booking = await insertBooking(bookingInsert);

  let squareInvoiceId: string;
  let squareInvoiceNumber: string | null = null;
  try {
    const invoice = await createSquareInvoiceDraft({
      customerId: squareCustomerId,
      bookingDate: booking.booking_date,
      formData,
      pricing,
    });
    squareInvoiceId = invoice.id;
    squareInvoiceNumber = invoice.invoiceNumber;

    await updateBookingSquareInvoice(
      booking.id,
      squareInvoiceId,
      squareInvoiceNumber
    );
    console.log(
      "[Booking Creator] ✅ Square invoice created and linked:",
      squareInvoiceId,
      squareInvoiceNumber
    );
  } catch (error) {
    console.error(
      "[Booking Creator] ❌ Failed to create Square invoice:",
      error
    );
    const invoiceMessage =
      error instanceof Error
        ? error.message
        : "Failed to create Square invoice";

    try {
      await deleteBooking(booking.id);
    } catch (deleteError) {
      const deleteMessage =
        deleteError instanceof Error
          ? deleteError.message
          : "Failed to delete booking";
      console.error(
        "[Booking Creator] ❌ Failed to cleanup booking after invoice error:",
        deleteError
      );

      return {
        success: false,
        status: 500,
        error:
          "Failed to process booking, and automatic cleanup also failed. Please contact support.",
        details: `Invoice error: ${invoiceMessage}; Cleanup error: ${deleteMessage}`,
      };
    }

    return {
      success: false,
      status: 500,
      error: "Failed to process booking. Please try again.",
      details: invoiceMessage,
    };
  }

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
