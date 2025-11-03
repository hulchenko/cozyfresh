import { NextRequest, NextResponse } from 'next/server';
import { createBooking } from '@/lib/calcom-client';
import { BookingFormData } from '@/types/booking';
import { calculateBookingPrice } from '@/lib/pricing-calculator';

export async function POST(request: NextRequest) {
  try {
    const formData: BookingFormData = await request.json();

    if (!formData.selectedDate || !formData.selectedTime) {
      return NextResponse.json(
        { error: 'Date and time are required' },
        { status: 400 }
      );
    }

    // Use the full ISO datetime from Cal.com
    if (!formData.selectedDateTime) {
      return NextResponse.json(
        { error: 'Invalid datetime format' },
        { status: 400 }
      );
    }

    // Calculate pricing for metadata
    const pricing = calculateBookingPrice(formData);

    // Prepare booking data for Cal.com
    const eventTypeId = parseInt(process.env.CAL_COM_EVENT_TYPE_ID || '0');
    
    const bookingData = {
      eventTypeId,
      start: formData.selectedDateTime,
      responses: {
        name: formData.name,
        email: formData.email,
        attendeePhoneNumber: `+1${formData.phone.replace(/\D/g, '')}`,
        location: {
          value: 'attendeeInPerson',
          optionValue: formData.address,
        },
        terms_link: true,
        notes: buildBookingNotes(formData, pricing),
      },
      timeZone: 'America/Edmonton',
      language: 'en',
      metadata: {
        serviceType: formData.serviceType,
        squareFootage: String(formData.squareFootage),
        estimatedTotal: String(pricing.subtotal),
        billableHours: String(pricing.billableHours),
      },
    };

    const booking = await createBooking(bookingData);

    console.log('[Booking API] Cal.com response:', JSON.stringify(booking, null, 2));

    return NextResponse.json({ 
      success: true, 
      booking,
      estimatedTotal: pricing.subtotal, // Subtotal (excl. GST) to match what user saw
    });
  } catch (error) {
    console.error('Error in booking creation API:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create booking' },
      { status: 500 }
    );
  }
}

function buildBookingNotes(formData: BookingFormData, pricing: ReturnType<typeof calculateBookingPrice>): string {
  const notes: string[] = [];

  const hasAdditionalAreas = formData.hasBasement || formData.hasLaundryRoom || formData.staircases > 0;
  const hasAddOns = formData.blindsWindows > 0 || formData.bedsheetChanges > 0 || formData.cleanFridge || formData.cleanOven;
  const { oneSeater, twoSeater, threeSeater, chair } = formData.furnitureCleaning;
  const hasUpholsteryCleaning = oneSeater > 0 || twoSeater > 0 || threeSeater > 0 || chair > 0;

  notes.push(`=== PROPERTY DETAILS ===`);
  notes.push(`Service Type: ${formData.serviceType}`);
  notes.push(`Square Footage: ${formData.squareFootage} sq ft`);
  notes.push(`Bedrooms: ${formData.bedrooms}, Bathrooms: ${formData.bathrooms}, Kitchens: ${formData.kitchens}`);
  
  if (formData.windows > 0) {
    notes.push(`Windows: ${formData.windows}`);
  }

  notes.push(`Pet Hair Level: ${formData.petHairLevel}`);

  if (hasAdditionalAreas) {
    notes.push(``);
    notes.push(`=== ADDITIONAL AREAS ===`);
    if (formData.hasBasement) notes.push(`✓ Basement`);
    if (formData.hasLaundryRoom) notes.push(`✓ Laundry Room`);
    if (formData.staircases > 0) notes.push(`Staircases: ${formData.staircases}`);
  }

  if (hasAddOns) {
    notes.push(``);
    notes.push(`=== ADD-ONS ===`);
    if (formData.blindsWindows > 0) notes.push(`Blinds/Curtains: ${formData.blindsWindows} windows`);
    if (formData.bedsheetChanges > 0) notes.push(`Bedsheet Changes: ${formData.bedsheetChanges}`);
    if (formData.cleanFridge) notes.push(`✓ Fridge Deep Clean (+$20)`);
    if (formData.cleanOven) notes.push(`✓ Oven Deep Clean (+$35)`);
  }

  if (hasUpholsteryCleaning) {
    notes.push(``);
    notes.push(`=== UPHOLSTERY CLEANING ===`);
    if (oneSeater > 0) notes.push(`1-Seater: ${oneSeater}`);
    if (twoSeater > 0) notes.push(`2-Seater: ${twoSeater}`);
    if (threeSeater > 0) notes.push(`3-Seater: ${threeSeater}`);
    if (chair > 0) notes.push(`Chair: ${chair}`);
  }

  notes.push(``);
  notes.push(`=== PRICING ESTIMATE ===`);
  notes.push(`Billable Hours: ${pricing.billableHours}hrs @ $100/hr`);
  notes.push(`Labor: $${pricing.baseLabor.toFixed(2)}`);
  if (pricing.fixedFees > 0) {
    notes.push(`Additional Fees: $${pricing.fixedFees.toFixed(2)}`);
  }
  notes.push(`Subtotal: $${pricing.subtotal.toFixed(2)}`);
  notes.push(`GST (5%): $${pricing.gst.toFixed(2)}`);
  if (pricing.travelFee > 0) {
    notes.push(`Travel Fee: $${pricing.travelFee.toFixed(2)}`);
  }
  notes.push(`ESTIMATED TOTAL: $${pricing.total.toFixed(2)}`);

  if (formData.parking) {
    notes.push(``);
    notes.push(`=== PARKING ===`);
    notes.push(formData.parking);
  }

  if (formData.accessDetails) {
    notes.push(``);
    notes.push(`=== ACCESS DETAILS ===`);
    notes.push(formData.accessDetails);
  }

  if (formData.additionalNotes) {
    notes.push(``);
    notes.push(`=== ADDITIONAL NOTES ===`);
    notes.push(formData.additionalNotes);
  }

  return notes.join('\n');
}

