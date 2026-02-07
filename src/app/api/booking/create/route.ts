import { NextRequest, NextResponse } from "next/server";
import { BookingFormData } from "@/types/booking";
import { calculateBookingPrice } from "@/lib/pricing-calculator";
import {
  createBooking as createBookingInDB,
  generateCancellationToken,
  isDateFullyBooked,
} from "@/lib/booking-service";
import { sendBookingConfirmation } from "@/lib/email-service";
import {
  createSquareCustomer,
  createSquareInvoiceDraft,
} from "@/lib/square-helpers";
import { BookingInsert } from "@/types/database";

export async function POST(request: NextRequest) {
  try {
    const formData: BookingFormData = await request.json();

    // Validate required fields
    if (!formData.selectedDate) {
      return NextResponse.json({ error: "Date is required" }, { status: 400 });
    }

    // Convert Date object to ISO date string (YYYY-MM-DD)
    const bookingDate =
      formData.selectedDate instanceof Date
        ? formData.selectedDate.toISOString().split("T")[0]
        : new Date(formData.selectedDate).toISOString().split("T")[0];

    // Check availability (max 2 bookings per day)
    const fullyBooked = await isDateFullyBooked(bookingDate);
    if (fullyBooked) {
      return NextResponse.json(
        { error: "This date is fully booked. Please select another date." },
        { status: 400 }
      );
    }

    // Calculate pricing
    const pricing = calculateBookingPrice(formData);

    const cancellationToken = generateCancellationToken();

    // Square integration is required - fail if it doesn't work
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
        "[Booking API] ✅ Square customer created/found:",
        squareCustomerId
      );
    } catch (error) {
      console.error(
        "[Booking API] ❌ Failed to create Square customer:",
        error
      );
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to create Square customer";

      // Extract user-friendly error message from Square API
      let userMessage =
        "Failed to process booking. Please check your information and try again.";
      if (errorMessage.includes("INVALID_PHONE_NUMBER")) {
        userMessage =
          "Invalid phone number format. Please use a valid phone number (e.g., (403) 555-0123).";
      } else if (errorMessage.includes("INVALID_EMAIL")) {
        userMessage =
          "Invalid email address. Please check your email and try again.";
      }

      return NextResponse.json(
        { error: userMessage, details: errorMessage },
        { status: 400 }
      );
    }

    // Step 2: Prepare booking data for database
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

      has_basement: formData.hasBasement,
      has_ceiling_fans: formData.hasCeilingFans,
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
      additional_notes: formData.additionalNotes || null,

      estimated_subtotal: pricing.discountedSubtotal,
      billable_hours: pricing.billableHours,

      square_customer_id: squareCustomerId || null,
    };

    const booking = await createBookingInDB(bookingInsert);

    // Create Square invoice - required for booking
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

      // Update booking with Square invoice ID and invoice number
      const { updateBookingSquareInvoice } = await import(
        "@/lib/booking-service"
      );
      await updateBookingSquareInvoice(
        booking.id,
        squareInvoiceId,
        squareInvoiceNumber
      );
      console.log(
        "[Booking API] ✅ Square invoice created and linked:",
        squareInvoiceId,
        squareInvoiceNumber
      );
    } catch (error) {
      console.error("[Booking API] ❌ Failed to create Square invoice:", error);
      // Delete the booking since Square integration failed
      try {
        const { deleteBooking } = await import("@/lib/booking-service");
        await deleteBooking(booking.id);
      } catch (deleteError) {
        console.error(
          "[Booking API] Failed to cleanup booking after invoice error:",
          deleteError
        );
      }

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to create Square invoice";
      return NextResponse.json(
        {
          error: "Failed to process booking. Please try again.",
          details: errorMessage,
        },
        { status: 500 }
      );
    }

    try {
      await sendBookingConfirmation(booking);
    } catch (error) {
      console.error("[Booking API] Failed to send confirmation email:", error);
    }

    try {
      const { sendAdminBookingNotification } = await import(
        "@/lib/email-service"
      );
      await sendAdminBookingNotification(booking);
    } catch (error) {
      console.error("[Booking API] Failed to send admin notification:", error);
    }

    // Return success response
    return NextResponse.json({
      success: true,
      booking: {
        id: booking.id,
        date: booking.booking_date,
        cancellationToken: booking.cancellation_token,
      },
      estimatedTotal: pricing.discountedSubtotal,
      billableHours: pricing.billableHours,
    });
  } catch (error) {
    console.error("[Booking API] Error creating booking:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create booking",
      },
      { status: 500 }
    );
  }
}
