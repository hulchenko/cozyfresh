/**
 * Square API Helper Functions
 * Utilities for working with Square customer data and bookings
 * 
 * Based on official Square Node.js SDK (Modern API):
 * https://github.com/square/square-nodejs-sdk
 * https://developer.squareup.com/docs/customers-api
 * https://developer.squareup.com/docs/invoices-api
 */

import { SquareClient } from 'square';
import { BookingFormData } from '@/types/booking';

const LOCATION_ID = process.env.SQUARE_LOCATION_ID || '';
const ACCESS_TOKEN = process.env.SQUARE_ACCESS_TOKEN || '';
const ENVIRONMENT = process.env.SQUARE_ENVIRONMENT === 'production' ? 'production' : 'sandbox';

/**
 * Initialize Square client using modern SDK
 * @see https://github.com/square/square-nodejs-sdk#usage
 */
function getSquareClient(): SquareClient {
  return new SquareClient({ 
    token: ACCESS_TOKEN,
    environment: ENVIRONMENT,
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
 * Create or find existing Square customer using modern SDK
 * 
 * @see https://github.com/square/square-nodejs-sdk#usage
 * @see https://developer.squareup.com/reference/square/customers-api/search-customers
 * @see https://developer.squareup.com/reference/square/customers-api/create-customer
 */
export async function createSquareCustomer(params: {
  name: string;
  email: string;
  phone: string;
  address: string;
}): Promise<{ id: string }> {
  const { name, email, phone, address } = params;
  const { givenName, familyName } = parseName(name);

  const client = getSquareClient();
  
  try {
    // Step 1: Search for existing customer by email to avoid duplicates
    const searchResponse = await client.customers.search({
      query: {
        filter: {
          emailAddress: {
            exact: email,
          },
        },
      },
    });

    // If customer exists, return their ID
    if (searchResponse.customers && searchResponse.customers.length > 0) {
      const customerId = searchResponse.customers[0].id;
      console.log('[Square] ✅ Found existing customer:', customerId);
      return { id: customerId! };
    }

    // Step 2: Create new customer if not found
    const createResponse = await client.customers.create({
      givenName,
      familyName,
      emailAddress: email,
      phoneNumber: phone.replace(/\D/g, ''), // Remove formatting
      address: {
        addressLine1: address,
      },
    });

    const customerId = createResponse.customer?.id;
    console.log('[Square] ✅ Created new customer:', customerId);
    
    if (!customerId) {
      throw new Error('Customer ID not returned from Square');
    }
    
    return { id: customerId };
  } catch (error) {
    console.error('[Square] ❌ Error creating/finding customer:', error);
    throw new Error(`Failed to create Square customer: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Create Square invoice draft using modern SDK
 * 
 * @see https://github.com/square/square-nodejs-sdk#usage
 * @see https://developer.squareup.com/reference/square/invoices-api/create-invoice
 * @see https://developer.squareup.com/docs/invoices-api/walkthrough
 */
export async function createSquareInvoiceDraft(params: {
  customerId: string;
  bookingDate: string;
  formData: BookingFormData;
  pricing: ReturnType<typeof import('./pricing-calculator').calculateBookingPrice>;
}): Promise<{ id: string }> {
  const { customerId, bookingDate, formData, pricing } = params;
  const client = getSquareClient();

  try {
    // Format date for invoice title
    const formattedDate = new Date(bookingDate + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const serviceTypeNames: Record<string, string> = {
      'regular': 'Regular Clean / AirBnb',
      'deep-clean': 'Deep Clean / Move Out',
    };

    // Create invoice draft using modern SDK
    const createResponse = await client.invoices.create({
      invoice: {
        locationId: LOCATION_ID,
        primaryRecipient: {
          customerId,
        },
        title: `${serviceTypeNames[formData.serviceType] || 'Cleaning'} - ${formattedDate}`,
        description: `Scheduled cleaning service for ${formData.address}`,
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
      idempotencyKey: `invoice-${customerId}-${Date.now()}`,
    });

    const invoiceId = createResponse.invoice?.id;
    console.log('[Square] ✅ Created invoice draft:', invoiceId);
    
    if (!invoiceId) {
      throw new Error('Invoice ID not returned from Square');
    }
    
    return { id: invoiceId };
  } catch (error) {
    console.error('[Square] ❌ Error creating invoice:', error);
    throw new Error(`Failed to create Square invoice: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
