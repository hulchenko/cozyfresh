import { NextRequest, NextResponse } from 'next/server';
import { BookingFormData } from '@/types/booking';
import { calculateBookingPrice } from '@/lib/pricing-calculator';
import { 
  createBooking as createBookingInDB, 
  generateCancellationToken,
  isDateFullyBooked 
} from '@/lib/booking-service';
import { sendBookingConfirmation } from '@/lib/email-service';
import { createSquareCustomer, createSquareInvoiceDraft } from '@/lib/square-helpers';
import { BookingInsert } from '@/types/database';

export async function POST(request: NextRequest) {
  try {
    const formData: BookingFormData = await request.json();

    // Validate required fields
    if (!formData.selectedDate) {
      return NextResponse.json(
        { error: 'Date is required' },
        { status: 400 }
      );
    }

    // Convert Date object to ISO date string (YYYY-MM-DD)
    const bookingDate = formData.selectedDate instanceof Date 
      ? formData.selectedDate.toISOString().split('T')[0]
      : new Date(formData.selectedDate).toISOString().split('T')[0];

    // Check availability (max 2 bookings per day)
    const fullyBooked = await isDateFullyBooked(bookingDate);
    if (fullyBooked) {
      return NextResponse.json(
        { error: 'This date is fully booked. Please select another date.' },
        { status: 400 }
      );
    }

    // Calculate pricing
    const pricing = calculateBookingPrice(formData);

    // Generate unique cancellation token
    const cancellationToken = generateCancellationToken();

    console.log('[Booking API] Creating booking for:', bookingDate);
    console.log('[Booking API] Customer:', formData.name, formData.email);

    // Step 1: Create or get Square customer
    let squareCustomerId: string | undefined;
    try {
      const customer = await createSquareCustomer({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
      });
      squareCustomerId = customer.id;
      console.log('[Booking API] Square customer created/found:', squareCustomerId);
    } catch (error) {
      console.error('[Booking API] Failed to create Square customer:', error);
      // Continue anyway - we'll handle invoice manually if needed
    }

    // Step 2: Prepare booking data for database
    const bookingInsert: BookingInsert = {
      booking_date: bookingDate,
      status: 'active',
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
      
      estimated_subtotal: pricing.subtotal,
      billable_hours: pricing.billableHours,
      
      square_customer_id: squareCustomerId || null,
    };

    // Step 3: Create booking in database
    const booking = await createBookingInDB(bookingInsert);
    console.log('[Booking API] Booking created in database:', booking.id);

    // Step 4: Create Square invoice draft
    let squareInvoiceId: string | undefined;
    if (squareCustomerId) {
      try {
        const invoice = await createSquareInvoiceDraft({
          customerId: squareCustomerId,
          bookingDate: booking.booking_date,
          formData,
          pricing,
        });
        squareInvoiceId = invoice.id;
        console.log('[Booking API] Square invoice draft created:', squareInvoiceId);
        
        // Update booking with invoice ID
        // We'll do this in a separate call to avoid circular dependency
      } catch (error) {
        console.error('[Booking API] Failed to create Square invoice:', error);
        // Continue anyway - can create invoice manually
      }
    }

    // Step 5: Send confirmation email to customer
    try {
      await sendBookingConfirmation(booking);
      console.log('[Booking API] Confirmation email sent to:', booking.customer_email);
    } catch (error) {
      console.error('[Booking API] Failed to send confirmation email:', error);
      // Don't fail the booking if email fails
    }

    // Step 6: Send admin notification email
    try {
      const { sendAdminBookingNotification } = await import('@/lib/email-service');
      await sendAdminBookingNotification(booking);
      console.log('[Booking API] Admin notification sent');
    } catch (error) {
      console.error('[Booking API] Failed to send admin notification:', error);
      // Don't fail the booking if email fails
    }

    // Return success response
    return NextResponse.json({ 
      success: true, 
      booking: {
        id: booking.id,
        date: booking.booking_date,
        cancellationToken: booking.cancellation_token,
      },
      estimatedTotal: pricing.subtotal,
    });
  } catch (error) {
    console.error('[Booking API] Error creating booking:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create booking' },
      { status: 500 }
    );
  }
}
