/**
 * Square API Helper Functions
 * Utilities for working with Square customer data and bookings
 */

import { BookingFormData } from '@/types/booking';

const LOCATION_ID = process.env.SQUARE_LOCATION_ID || '';

// Helper to get Square client instance (lazy initialization)
function getSquareClient() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const square = require('square');
  
  // Debug: log what's available
  console.log('[Square] Available exports:', Object.keys(square));
  
  // Try to get the Client constructor
  const Client = square.Client || square.default?.Client || square;
  
  console.log('[Square] Using Client:', typeof Client);
  
  return new Client({
    accessToken: process.env.SQUARE_ACCESS_TOKEN,
    environment: process.env.SQUARE_ENVIRONMENT === 'production' ? 'production' : 'sandbox',
  });
}

export interface CalComBookingResponses {
  // Contact & Location
  phone?: string;
  address?: string;
  postalCode?: string;
  
  // Service Details
  serviceType?: string;
  squareFootage?: string;
  
  // Property Details
  bedrooms?: string;
  bathrooms?: string;
  levels?: string;
  kitchens?: string;
  windows?: string;
  
  // Add-Ons (checkboxes)
  basement?: string;
  insideCabinets?: string;
  ceilingFans?: string;
  blindsCurtains?: string;
  balconyPatio?: string;
  garbageDisposal?: string;
  
  // Deep Appliance Cleaning (checkboxes)
  oven?: string;
  refrigerator?: string;
  dishwasher?: string;
  microwave?: string;
  
  // Pets
  petHairLevel?: string;
  
  // Instructions & Notes
  parking?: string;
  accessDetails?: string;
  additionalNotes?: string;
  
  // Calculated
  estimatedTotal?: string;
  
  [key: string]: string | undefined;
}

export interface CalComBookingData {
  uid: string;
  attendeeName: string;
  attendeeEmail: string;
  startTime: string;
  endTime: string;
  location?: string;
  responses?: CalComBookingResponses;
}

/**
 * Builds a comprehensive customer note from Cal.com booking data
 * for display in Square customer profile.
 * 
 * @param booking - Cal.com booking data
 * @returns Formatted string with all booking details for Square customer note
 * 
 * @example
 * ```
 * const note = buildCustomerNote(booking);
 * // Returns:
 * // Booking: Thu, Nov 15, 2025 at 10:00 AM
 * // Service: Deep Cleaning
 * // Property: 3BR / 2BA (2 levels) • 1500 sq ft
 * // Add-Ons: Basement, Inside Cabinets, Ceiling Fans, 2 Kitchens
 * // Deep Appliance Cleaning: Oven, Refrigerator
 * // Pets: Moderate pet hair
 * // Location: 123 Main St NE, Calgary
 * // Access: Door code 1234, buzzer #5
 * // Parking: Visitor parking in front
 * // Notes: Allergic to strong scents, please use eco-friendly products
 * // Estimated: $380 CAD
 * ```
 */
export function buildCustomerNote(booking: CalComBookingData): string {
  const { startTime, location, responses } = booking;
  
  // Format date and time
  const bookingDate = new Date(startTime).toLocaleDateString('en-CA', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const bookingTime = new Date(startTime).toLocaleTimeString('en-CA', {
    hour: '2-digit',
    minute: '2-digit',
  });
  
  const bookingDetails = [
    `Booking: ${bookingDate} at ${bookingTime}`,
    `Service: ${responses?.serviceType || 'Cleaning Service'}`,
  ];
  
  // Property details
  if (responses?.bedrooms || responses?.bathrooms) {
    const propertyInfo = `${responses?.bedrooms || '?'}BR / ${responses?.bathrooms || '?'}BA`;
    const levelsInfo = responses?.levels ? ` (${responses.levels} level${responses.levels !== '1' ? 's' : ''})` : '';
    const sqFtInfo = responses?.squareFootage ? ` • ${responses.squareFootage} sq ft` : '';
    bookingDetails.push(`Property: ${propertyInfo}${levelsInfo}${sqFtInfo}`);
  }
  
  const isSelected = (value?: string) => value === 'yes' || value === 'true';
  const extras = [];
  if (isSelected(responses?.basement)) extras.push('Basement');
  if (isSelected(responses?.insideCabinets)) extras.push('Inside Cabinets');
  if (isSelected(responses?.ceilingFans)) extras.push('Ceiling Fans');
  if (isSelected(responses?.blindsCurtains)) extras.push('Blinds/Curtains');
  if (isSelected(responses?.balconyPatio)) extras.push('Balcony/Patio');
  if (isSelected(responses?.garbageDisposal)) extras.push('Garbage Disposal');
  if (responses?.kitchens && responses.kitchens !== '1') extras.push(`${responses.kitchens} Kitchens`);
  if (responses?.windows) extras.push(`${responses.windows} Windows`);
  
  if (extras.length > 0) {
    bookingDetails.push(`Add-Ons: ${extras.join(', ')}`);
  }
  
  const appliances = [];
  if (isSelected(responses?.oven)) appliances.push('Oven');
  if (isSelected(responses?.refrigerator)) appliances.push('Refrigerator');
  if (isSelected(responses?.dishwasher)) appliances.push('Dishwasher');
  if (isSelected(responses?.microwave)) appliances.push('Microwave');
  
  if (appliances.length > 0) {
    bookingDetails.push(`Deep Appliance Cleaning: ${appliances.join(', ')}`);
  }
  
  const hasPetHair = responses?.petHairLevel && 
    responses.petHairLevel !== 'None' && 
    responses.petHairLevel !== 'No';
  
  if (hasPetHair) {
    bookingDetails.push(`Pets: ${responses.petHairLevel} pet hair`);
  }
  
  if (location || responses?.address) {
    bookingDetails.push(`Location: ${location || responses?.address}`);
  }
  
  if (responses?.accessDetails) {
    bookingDetails.push(`Access: ${responses.accessDetails}`);
  }
  
  if (responses?.parking) {
    bookingDetails.push(`Parking: ${responses.parking}`);
  }
  
  if (responses?.additionalNotes) {
    bookingDetails.push(`Notes: ${responses.additionalNotes}`);
  }
  
  if (responses?.estimatedTotal) {
    bookingDetails.push(`Estimated: $${responses.estimatedTotal} CAD`);
  }
  
  return bookingDetails.join('\n\n');
}

/**
 * Parses a full name into given name and family name
 * 
 * @param fullName - Full name string
 * @returns Object with givenName and familyName
 * 
 * @example
 * parseName("Sarah Johnson") // { givenName: "Sarah", familyName: "Johnson" }
 * parseName("John") // { givenName: "John", familyName: "" }
 */
export function parseName(fullName: string): { givenName: string; familyName: string } {
  const nameParts = fullName.trim().split(' ');
  const givenName = nameParts[0] || fullName;
  const familyName = nameParts.slice(1).join(' ') || '';
  
  return { givenName, familyName };
}

// ============================================================================
// NEW BOOKING SYSTEM INTEGRATION
// ============================================================================

/**
 * Create or find existing Square customer
 */
export async function createSquareCustomer(params: {
  name: string;
  email: string;
  phone: string;
  address: string;
}): Promise<{ id: string }> {
  const { name, email, phone, address } = params;
  const { givenName, familyName } = parseName(name);

  const squareClient = getSquareClient();
  
  try {
    // First, search for existing customer by email
    const searchResponse = await squareClient.customersApi.searchCustomers({
      query: {
        filter: {
          emailAddress: {
            exact: email,
          },
        },
      },
    });

    if (searchResponse.result.customers && searchResponse.result.customers.length > 0) {
      console.log('[Square] Found existing customer:', searchResponse.result.customers[0].id);
      return { id: searchResponse.result.customers[0].id! };
    }

    // Create new customer if not found
    const createResponse = await squareClient.customersApi.createCustomer({
      givenName,
      familyName,
      emailAddress: email,
      phoneNumber: phone.replace(/\D/g, ''), // Remove formatting
      address: {
        addressLine1: address,
      },
    });

    console.log('[Square] Created new customer:', createResponse.result.customer?.id);
    return { id: createResponse.result.customer!.id! };
  } catch (error) {
    console.error('[Square] Error creating/finding customer:', error);
    throw new Error('Failed to create Square customer');
  }
}

/**
 * Create Square invoice draft
 */
export async function createSquareInvoiceDraft(params: {
  customerId: string;
  bookingDate: string;
  formData: BookingFormData;
  pricing: ReturnType<typeof import('./pricing-calculator').calculateBookingPrice>;
}): Promise<{ id: string }> {
  const { customerId, bookingDate, formData, pricing } = params;
  const squareClient = getSquareClient();

  try {
    // Build line items from pricing breakdown
    const lineItems: any[] = [];

    // Add each line item from the pricing calculation
    pricing.lineItems.forEach(item => {
      if (item.price && item.price > 0) {
        lineItems.push({
          name: item.description,
          quantity: '1',
          basePriceMoney: {
            amount: BigInt(Math.round(item.price * 100)), // Convert to cents
            currency: 'CAD',
          },
        });
      }
    });

    // Add labor if not already itemized
    if (!lineItems.some(item => item.name.includes('Labor'))) {
      lineItems.push({
        name: `Cleaning Service (${pricing.billableHours}hrs @ $100/hr)`,
        quantity: '1',
        basePriceMoney: {
          amount: BigInt(Math.round(pricing.baseLabor * 100)),
          currency: 'CAD',
        },
      });
    }

    // Format date for invoice title
    const formattedDate = new Date(bookingDate).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const serviceTypeNames: Record<string, string> = {
      'regular': 'Regular Clean',
      'deep-clean': 'Deep Clean',
    };

    // Create invoice
    const createResponse = await squareClient.invoicesApi.createInvoice({
      invoice: {
        locationId: LOCATION_ID,
        customerId,
        title: `${serviceTypeNames[formData.serviceType] || 'Cleaning'} - ${formattedDate}`,
        description: `Scheduled cleaning service for ${formData.address}`,
        primaryRecipient: {
          customerId,
        },
        paymentRequests: [
          {
            requestType: 'BALANCE',
            dueDate: bookingDate,
          },
        ],
        invoiceNumber: `CLN-${Date.now()}`,
        deliveryMethod: 'EMAIL',
        acceptedPaymentMethods: {
          card: true,
          squareGiftCard: false,
          bankAccount: false,
        },
      },
    });

    console.log('[Square] Created invoice draft:', createResponse.result.invoice?.id);
    return { id: createResponse.result.invoice!.id! };
  } catch (error) {
    console.error('[Square] Error creating invoice:', error);
    throw new Error('Failed to create Square invoice');
  }
}
