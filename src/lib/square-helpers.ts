/**
 * Square API Helper Functions
 * Utilities for working with Square customer data and bookings
 * 
 * Based on official Square Node.js SDK (Modern API v43):
 * https://github.com/square/square-nodejs-sdk
 * https://developer.squareup.com/docs/customers-api
 * https://developer.squareup.com/docs/invoices-api
 */

import { SquareClient, SquareEnvironment, Currency } from 'square';
import { BookingFormData } from '@/types/booking';

const LOCATION_ID = process.env.SQUARE_LOCATION_ID || '';
const ACCESS_TOKEN = process.env.SQUARE_ACCESS_TOKEN || '';
const IS_PRODUCTION = process.env.SQUARE_ENVIRONMENT === 'production';

/**
 * Initialize Square client using modern SDK
 * @see https://github.com/square/square-nodejs-sdk#usage
 */
function getSquareClient(): SquareClient {
  if (!ACCESS_TOKEN || !LOCATION_ID) {
    throw new Error('Square credentials not configured. Set SQUARE_ACCESS_TOKEN and SQUARE_LOCATION_ID environment variables.');
  }
  
  return new SquareClient({ 
    token: ACCESS_TOKEN,
    environment: IS_PRODUCTION ? SquareEnvironment.Production : SquareEnvironment.Sandbox,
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

    if (searchResponse.customers && searchResponse.customers.length > 0) {
      const customerId = searchResponse.customers[0].id;
      console.log('[Square] ✅ Found existing customer:', customerId);
      return { id: customerId! };
    }

    // Step 2: Create new customer
    const createResponse = await client.customers.create({
      givenName,
      familyName,
      emailAddress: email,
      phoneNumber: phone.replace(/\D/g, ''),
      address: {
        addressLine1: address,
      },
    });

    const customerId = createResponse.customer?.id;
    
    if (!customerId) {
      throw new Error('Customer ID not returned from Square');
    }
    
    console.log('[Square] ✅ Created new customer:', customerId);
    return { id: customerId };
  } catch (error) {
    console.error('[Square] ❌ Error creating/finding customer:', error);
    throw new Error(`Failed to create Square customer: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Create Square invoice draft using modern SDK
 * 
 * Square invoices require an Order to be created first with line items.
 * 
 * @see https://github.com/square/square-nodejs-sdk#usage
 * @see https://developer.squareup.com/reference/square/orders-api/create-order
 * @see https://developer.squareup.com/reference/square/invoices-api/create-invoice
 * @see https://developer.squareup.com/docs/invoices-api/walkthrough
 */
export async function createSquareInvoiceDraft(params: {
  customerId: string;
  bookingDate: string;
  formData: BookingFormData;
  pricing: ReturnType<typeof import('./pricing-calculator').calculateBookingPrice>;
}): Promise<{ id: string; orderId: string }> {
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

    const serviceName = serviceTypeNames[formData.serviceType] || 'Cleaning Service';
    
    // Build detailed line items for the order
    const orderLineItems = [];
    
    // Build service summary for the labor line
    const serviceSummary = pricing.lineItems
      .filter(item => item.minutes && item.minutes > 0)
      .map(item => item.description)
      .join(', ');
    
    // 1. Main labor line: Service type with total hours and price
    orderLineItems.push({
      name: `${serviceName} - ${formattedDate}`,
      quantity: '1',
      note: `${pricing.billableHours} hours × 2 cleaners (${serviceSummary})`,
      basePriceMoney: {
        amount: BigInt(Math.round(pricing.baseLabor * 100)),
        currency: Currency.Cad,
      },
    });
    
    // 2. Add-ons: Only fixed-price items (furniture, pet hair, etc.)
    for (const item of pricing.lineItems) {
      if (item.price > 0) {
        // Extract quantity and format with × symbol
        const match = item.description.match(/^(\d+)\s+(.+?)s?$/);
        
        let itemName = item.description;
        let quantity = 1;
        
        if (match) {
          quantity = parseInt(match[1], 10);
          const baseName = match[2];
          const unitPrice = item.price / quantity;
          
          // Show unit price for multi-quantity items
          if (quantity > 1) {
            itemName = `${baseName} (${quantity} × $${unitPrice.toFixed(2)})`;
          } else {
            itemName = baseName;
          }
        }
        
        orderLineItems.push({
          name: itemName,
          quantity: '1',
          basePriceMoney: {
            amount: BigInt(Math.round(item.price * 100)),
            currency: Currency.Cad,
          },
        });
      }
    }
    
    // Step 1: Create an Order (required for invoices)
    const orderResponse = await client.orders.create({
      order: {
        locationId: LOCATION_ID,
        customerId: customerId,
        lineItems: orderLineItems,
      },
      idempotencyKey: `order-${customerId}-${Date.now()}`,
    });

    const orderId = orderResponse.order?.id;
    
    if (!orderId) {
      throw new Error('Order ID not returned from Square');
    }
    
    console.log('[Square] ✅ Created order:', orderId);

    // Step 2: Create invoice draft linked to the order
    const invoiceResponse = await client.invoices.create({
      invoice: {
        locationId: LOCATION_ID,
        orderId: orderId,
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
      idempotencyKey: `invoice-${customerId}-${Date.now()}`,
    });

    const invoiceId = invoiceResponse.invoice?.id;
    
    if (!invoiceId) {
      throw new Error('Invoice ID not returned from Square');
    }
    
    console.log('[Square] ✅ Created invoice draft:', invoiceId);
    return { id: invoiceId, orderId };
  } catch (error) {
    console.error('[Square] ❌ Error creating invoice:', error);
    throw new Error(`Failed to create Square invoice: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
