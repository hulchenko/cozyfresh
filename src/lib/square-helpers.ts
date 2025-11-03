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

/**
 * Helper to split full name into given and family names.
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
