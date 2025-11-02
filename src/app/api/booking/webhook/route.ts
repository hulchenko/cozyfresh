import { SquareClient, SquareEnvironment } from 'square';
import { NextResponse } from 'next/server';
import { buildCustomerNote, parseName, type CalComBookingData } from '@/lib/square-helpers';
import { BookingFormData, ServiceType, PetHairLevel, PriceBreakdown } from '@/types/booking';
import { calculateBookingPrice } from '@/lib/pricing-calculator';

// Initialize Square client
const square = new SquareClient({
  token: process.env.SQUARE_ACCESS_TOKEN!,
  environment: process.env.NODE_ENV === 'production' 
    ? SquareEnvironment.Production 
    : SquareEnvironment.Sandbox,
});

function parseBookingDataForInvoice(booking: CalComBookingData): { formData: BookingFormData; pricing: PriceBreakdown } {
  const responses = booking.responses || {};
  
  const formData: BookingFormData = {
    serviceType: (responses.serviceType as ServiceType) || ServiceType.REGULAR,
    squareFootage: parseInt(responses.squareFootage || '0') || 0,
    bedrooms: parseInt(responses.bedrooms || '1') || 1,
    bathrooms: parseInt(responses.bathrooms || '1') || 1,
    kitchens: parseInt(responses.kitchens || '1') || 1,
    windows: parseInt(responses.windows || '0') || 0,
    petHairLevel: (responses.petHairLevel as PetHairLevel) || PetHairLevel.NONE,
    hasBasement: responses.basement === 'yes',
    hasCeilingFans: responses.ceilingFans === 'yes',
    blindsWindows: responses.blindsCurtains === 'yes' ? parseInt(responses.windows || '0') || 0 : 0,
    hasLaundryRoom: false, // Not in current form
    staircases: 0, // Not in current form
    bedsheetChanges: 0, // Not in current form
    cleanFridge: responses.refrigerator === 'yes',
    cleanOven: responses.oven === 'yes',
    furnitureCleaning: {
      oneSeater: 0,
      twoSeater: 0,
      threeSeater: 0,
      chair: 0,
    },
    selectedDate: new Date(booking.startTime),
    selectedTime: new Date(booking.startTime).toTimeString().slice(0, 5),
    name: booking.attendeeName,
    email: booking.attendeeEmail,
    phone: responses.phone || '',
    address: responses.address || booking.location || '',
    parking: responses.parking || '',
    accessDetails: responses.accessDetails || '',
    additionalNotes: responses.additionalNotes || '',
    isWithinCalgary: true,
    requiresTravelFee: false,
  };
  
  const pricing = calculateBookingPrice(formData);
  
  return { formData, pricing };
}

function buildSquareInvoiceLineItems(formData: BookingFormData, pricing: PriceBreakdown) {
  const lineItems = [];
  
  // Labor
  lineItems.push({
    name: `Professional Cleaning Service (${pricing.billableHours}hrs)`,
    quantity: '1',
    basePriceMoney: {
      amount: BigInt(Math.round(pricing.baseLabor * 100)),
      currency: 'CAD' as const,
    },
    note: `${formData.bedrooms} beds, ${formData.bathrooms} baths, ${formData.kitchens} kitchen(s)`,
  });
  
  // Add individual line items from pricing breakdown
  for (const item of pricing.lineItems) {
    if (item.price > 0) {
      lineItems.push({
        name: item.description,
        quantity: '1',
        basePriceMoney: {
          amount: BigInt(Math.round(item.price * 100)),
          currency: 'CAD' as const,
        },
      });
    }
  }
  
  // Travel fee (if applicable)
  if (pricing.travelFee > 0) {
    lineItems.push({
      name: 'Travel Fee (50km radius)',
      quantity: '1',
      basePriceMoney: {
        amount: BigInt(Math.round(pricing.travelFee * 100)),
        currency: 'CAD' as const,
      },
    });
  }
  
  return lineItems;
}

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
    
    // Build booking data for customer note and invoice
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
    
    let customerId: string | undefined;
    
    // If customer already exists, use their ID
    if (existingCustomer.customers && existingCustomer.customers.length > 0) {
      const customer = existingCustomer.customers[0];
      customerId = customer.id;
      
      if (process.env.NODE_ENV === 'development') {
        console.log('[Square] Customer already exists:', customerId);
      }
    } else {
      // Parse name and build customer note
      const { givenName, familyName } = parseName(attendeeName);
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
      
      customerId = newCustomer.customer?.id;
      
      if (process.env.NODE_ENV === 'development') {
        console.log('[Square] ✅ Customer created successfully:', customerId);
        console.log('[Square] Customer details:', {
          name: `${givenName} ${familyName}`,
          email: attendeeEmail,
        });
      }
    }
    
    // Create invoice draft
    let invoiceId: string | undefined;
    
    try {
      if (!customerId) {
        throw new Error('Customer ID not found');
      }

      // Parse booking data and calculate pricing
      const { pricing, formData } = parseBookingDataForInvoice(booking);
      
      // Create line items for Square invoice
      const lineItems = buildSquareInvoiceLineItems(formData, pricing);
      
      // First, create an order
      const order = await square.orders.create({
        order: {
          locationId: process.env.SQUARE_LOCATION_ID!,
          customerId,
          lineItems,
          taxes: [
            {
              name: 'GST',
              percentage: '5',
              scope: 'ORDER',
            },
          ],
        },
      });
      
      // Then create invoice with the order
      const invoice = await square.invoices.create({
        invoice: {
          locationId: process.env.SQUARE_LOCATION_ID!,
          orderId: order.order?.id,
          primaryRecipient: {
            customerId,
          },
          paymentRequests: [
            {
              requestType: 'BALANCE',
              dueDate: new Date(startTime).toISOString().split('T')[0],
            },
          ],
          deliveryMethod: 'EMAIL',
          invoiceNumber: `BOOKING-${uid}`,
          title: `Cleaning Service - ${new Date(startTime).toLocaleDateString()}`,
          description: `Professional cleaning service scheduled for ${new Date(startTime).toLocaleString()}`,
        },
      });
      
      invoiceId = invoice.invoice?.id;
      
      if (process.env.NODE_ENV === 'development') {
        console.log('[Square] ✅ Invoice draft created:', invoiceId);
        console.log('[Square] Invoice total:', `$${pricing.total.toFixed(2)}`);
      }
    } catch (invoiceError) {
      console.error('[Square] ⚠️  Failed to create invoice draft:', invoiceError);
      // Don't fail the webhook if invoice creation fails
    }
    
    return NextResponse.json({
      success: true,
      message: 'Customer and invoice created successfully',
      customerId,
      invoiceId,
    });
    
  } catch (error) {
    console.error('[Square] ❌ Error processing booking webhook:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to process webhook',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

