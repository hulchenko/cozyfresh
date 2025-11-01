import { SquareClient, SquareEnvironment } from 'square';
import { NextResponse } from 'next/server';
import { buildCustomerNote, parseName, type CalComBookingData } from '@/lib/square-helpers';

// Initialize Square client
const square = new SquareClient({
  token: process.env.SQUARE_ACCESS_TOKEN!,
  environment: process.env.NODE_ENV === 'production' 
    ? SquareEnvironment.Production 
    : SquareEnvironment.Sandbox,
});

export async function POST(req: Request) {
  try {
    const rawBody = await req.json();
    
    // Cal.com wraps everything in a payload object
    const { payload } = rawBody;
    
    if (!payload) {
      console.error('[Square] Invalid Cal.com webhook format - missing payload');
      return NextResponse.json(
        { error: 'Invalid webhook format' },
        { status: 400 }
      );
    }
    
    console.log('[Cal.com Webhook] Processing booking:', payload.uid);
    
    // Extract customer information from Cal.com's structure
    const attendee = payload.attendees?.[0];
    if (!attendee?.name || !attendee?.email) {
      console.error('[Square] Missing required customer information');
      return NextResponse.json(
        { error: 'Missing customer name or email' },
        { status: 400 }
      );
    }
    
    const attendeeName = attendee.name;
    const attendeeEmail = attendee.email;
    const uid = payload.uid;
    const startTime = payload.startTime;
    const location = payload.location;
    
    // Extract responses from Cal.com's nested structure
    const responses = payload.responses || {};
    const userResponses = payload.userFieldsResponses || {};
    
    // Map Cal.com's response format to our interface
    const extractValue = (key: string) => {
      const response = responses[key] || userResponses[key];
      if (!response) return undefined;
      
      // Handle different value types
      if (typeof response.value === 'object' && response.value?.value) {
        return response.value.value; // Nested value (like location)
      }
      if (Array.isArray(response.value)) {
        return response.value.join(', '); // Convert arrays to comma-separated string
      }
      return response.value?.toString();
    };
    
    // Check if a checkbox option is selected
    const isSelected = (key: string, option: string) => {
      const response = responses[key] || userResponses[key];
      if (!response?.value) return false;
      if (Array.isArray(response.value)) {
        return response.value.includes(option);
      }
      return false;
    };
    
    // Check if customer already exists in Square
    const existingCustomer = await square.customers.search({
      query: {
        filter: {
          emailAddress: {
            exact: attendeeEmail,
          },
        },
      },
    });
    
    // If customer already exists, skip creation
    if (existingCustomer.customers && existingCustomer.customers.length > 0) {
      const customer = existingCustomer.customers[0];
      
      if (process.env.NODE_ENV === 'development') {
        console.log('[Square] Customer already exists:', customer.id);
      }
      
      return NextResponse.json({
        success: true,
        message: 'Customer already exists',
        customerId: customer.id,
      });
    }
    
    // Parse name and build customer note
    const { givenName, familyName } = parseName(attendeeName);
    
    // Build booking object in our expected format for the helper function
    const booking: CalComBookingData = {
      uid,
      attendeeName,
      attendeeEmail,
      startTime,
      endTime: payload.endTime,
      location,
      responses: {
        phone: attendee.phoneNumber,
        address: location,
        serviceType: extractValue('service_type'),
        squareFootage: extractValue('square_footage'),
        bedrooms: extractValue('bedrooms'),
        bathrooms: extractValue('bathrooms'),
        levels: extractValue('levels'),
        kitchens: extractValue('kitchens'),
        windows: extractValue('windows'),
        petHairLevel: extractValue('pet_hair_level'),
        
        // Add-ons (checkboxes)
        basement: isSelected('add_ons', 'Basement') ? 'yes' : undefined,
        insideCabinets: isSelected('add_ons', 'Inside Cabinets') ? 'yes' : undefined,
        ceilingFans: isSelected('add_ons', 'Ceiling Fans') ? 'yes' : undefined,
        blindsCurtains: isSelected('add_ons', 'Blinds/Curtains') ? 'yes' : undefined,
        balconyPatio: isSelected('add_ons', 'Balcony/Patio') ? 'yes' : undefined,
        garbageDisposal: isSelected('add_ons', 'Garbage Disposal') ? 'yes' : undefined,
        
        // Deep appliance cleaning (checkboxes)
        oven: isSelected('deep_appliance_cleaning', 'Oven') ? 'yes' : undefined,
        refrigerator: isSelected('deep_appliance_cleaning', 'Refrigerator') ? 'yes' : undefined,
        dishwasher: isSelected('deep_appliance_cleaning', 'Dishwasher') ? 'yes' : undefined,
        microwave: isSelected('deep_appliance_cleaning', 'Microwave') ? 'yes' : undefined,
        
        // Instructions
        parking: extractValue('parking'),
        accessDetails: extractValue('access_details'),
        additionalNotes: extractValue('notes') || payload.additionalNotes,
      }
    };
    
    const customerNote = buildCustomerNote(booking);
    
    // Create new customer in Square
    const newCustomer = await square.customers.create({
      givenName,
      familyName: familyName || undefined,
      emailAddress: attendeeEmail,
      phoneNumber: attendee.phoneNumber || undefined,
      address: location ? {
        addressLine1: location,
      } : undefined,
      note: customerNote,
      referenceId: `cal_${uid}`, // Link to Cal.com booking
    });
    
    const customerId = newCustomer.customer?.id;
    
    if (process.env.NODE_ENV === 'development') {
      console.log('[Square] ✅ Customer created successfully:', customerId);
      console.log('[Square] Customer details:', {
        name: `${givenName} ${familyName}`,
        email: attendeeEmail,
        note: customerNote,
      });
    }
    
    return NextResponse.json({
      success: true,
      message: 'Customer created successfully',
      customerId,
    });
    
  } catch (error) {
    console.error('[Square] ❌ Error processing booking webhook:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to create Square customer',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

