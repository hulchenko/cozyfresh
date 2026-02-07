import { SquareClient, SquareEnvironment, Currency } from 'square';
import { BookingFormData } from '@/types/booking';

const LOCATION_ID = process.env.SQUARE_LOCATION_ID || '';
const ACCESS_TOKEN = process.env.SQUARE_ACCESS_TOKEN || '';
const IS_PRODUCTION = process.env.SQUARE_ENVIRONMENT === 'production';

function getSquareClient(): SquareClient {
  if (!ACCESS_TOKEN || !LOCATION_ID) {
    throw new Error('Square credentials not configured. Set SQUARE_ACCESS_TOKEN and SQUARE_LOCATION_ID environment variables.');
  }
  
  return new SquareClient({ 
    token: ACCESS_TOKEN,
    environment: IS_PRODUCTION ? SquareEnvironment.Production : SquareEnvironment.Sandbox,
  });
}

function capitalizeName(name: string): string {
  if (!name) return '';
  
  return name
    .trim()
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function capitalizeAddress(address: string): string {
  if (!address) return '';
  
  const abbreviations: Record<string, string> = {
    'st': 'St',
    'rd': 'Rd',
    'ave': 'Ave',
    'blvd': 'Blvd',
    'dr': 'Dr',
    'ln': 'Ln',
    'cir': 'Cir',
    'ct': 'Ct',
  };
  
  return address
    .trim()
    .toLowerCase()
    .split(' ')
    .map((word, index) => {
      const cleaned = word.replace(/[.,]/g, '');
      if (index === 0 && /^\d+$/.test(cleaned)) {
        return word;
      }
      if (abbreviations[cleaned]) {
        return abbreviations[cleaned];
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export function parseName(fullName: string): { givenName: string; familyName: string } {
  const capitalized = capitalizeName(fullName);
  const nameParts = capitalized.trim().split(' ');
  const givenName = nameParts[0] || capitalized;
  const familyName = nameParts.slice(1).join(' ') || '';
  
  return { givenName, familyName };
}

export async function createSquareCustomer(params: {
  name: string;
  email: string;
  phone: string;
  address: string;
}): Promise<{ id: string }> {
  const { name, email, phone, address } = params;
  
  const normalizedName = capitalizeName(name);
  const normalizedAddress = capitalizeAddress(address);
  const cleanedPhone = phone.replace(/\D/g, '');
  const { givenName, familyName } = parseName(normalizedName);

  const client = getSquareClient();
  
  try {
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
      const existingCustomer = searchResponse.customers[0];
      const customerId = existingCustomer.id!;
      
      const customerVersion = (existingCustomer as any).version ?? 0;
      
      const existingName = `${existingCustomer.givenName || ''} ${existingCustomer.familyName || ''}`.trim();
      const existingPhone = existingCustomer.phoneNumber?.replace(/\D/g, '') || '';
      const existingAddress = existingCustomer.address?.addressLine1 || '';
      const existingNote = existingCustomer.note || '';
      
      const normalizedExistingName = capitalizeName(existingName);
      const normalizedExistingAddress = capitalizeAddress(existingAddress);
      
      const nameChanged = normalizedExistingName !== normalizedName && normalizedExistingName !== '';
      const phoneChanged = existingPhone !== cleanedPhone && cleanedPhone.length >= 10;
      const addressChanged = normalizedExistingAddress !== normalizedAddress && normalizedExistingAddress !== '';
      
      const noteEntries: string[] = [];
      const timestamp = new Date().toISOString().split('T')[0];
      
      if (nameChanged && existingName) {
        noteEntries.push(`Name: ${existingName}`);
      }
      if (phoneChanged && existingPhone) {
        noteEntries.push(`Phone: ${existingPhone}`);
      }
      if (addressChanged && existingAddress) {
        noteEntries.push(`Address: ${existingAddress}`);
      }
      
      const updateData: any = {
        customerId,
        version: customerVersion,
        givenName,
        familyName,
        emailAddress: email,
      };
      
      if (cleanedPhone && cleanedPhone.length >= 10) {
        updateData.phoneNumber = cleanedPhone;
      }
      
      if (normalizedAddress) {
        updateData.address = {
          addressLine1: normalizedAddress,
        };
      }
      
      let finalNote = existingNote || '';
      if (noteEntries.length > 0) {
        const newEntry = `[${timestamp}] ${noteEntries.join(' | ')}`;
        finalNote = existingNote 
          ? `${existingNote}\n${newEntry}`
          : newEntry;
      }
      
      updateData.note = finalNote.substring(0, 2000);
      
      const updateResponse = await client.customers.update(updateData);
      
      if (updateResponse.customer?.id) {
        return { id: customerId };
      } else {
        return { id: customerId };
      }
    }

    const createResponse = await client.customers.create({
      givenName,
      familyName,
      emailAddress: email,
      phoneNumber: cleanedPhone && cleanedPhone.length >= 10 ? cleanedPhone : undefined,
      address: {
        addressLine1: normalizedAddress,
      },
    });

    const customerId = createResponse.customer?.id;
    
    if (!customerId) {
      throw new Error('Customer ID not returned from Square');
    }
    
    return { id: customerId };
  } catch (error) {
    console.error('[Square] ❌ Error creating/finding customer:', error);
    throw new Error(`Failed to create Square customer: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function createSquareInvoiceDraft(params: {
  customerId: string;
  bookingDate: string;
  formData: BookingFormData;
  pricing: ReturnType<typeof import('./pricing-calculator').calculateBookingPrice>;
}): Promise<{ id: string; orderId: string; invoiceNumber: string | null }> {
  const { customerId, bookingDate, formData, pricing } = params;
  const client = getSquareClient();

  try {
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
    
    const orderLineItems = [];
    
    const serviceSummary = pricing.lineItems
      .filter(item => item.minutes && item.minutes > 0)
      .map(item => item.description)
      .join(', ');
    
    orderLineItems.push({
      name: `${serviceName} - ${formattedDate}`,
      quantity: '1',
      note: `${pricing.billableHours} hours × 2 cleaners (${serviceSummary})`,
      basePriceMoney: {
        amount: BigInt(Math.round(pricing.baseLabor * 100)),
        currency: Currency.Cad,
      },
    });
    
    for (const item of pricing.lineItems) {
      if (item.price > 0) {
        const match = item.description.match(/^(\d+)\s+(.+?)s?$/);
        
        let itemName = item.description;
        let quantity = 1;
        
        if (match) {
          quantity = parseInt(match[1], 10);
          const baseName = match[2];
          const unitPrice = item.price / quantity;
          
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

    if (pricing.promo && pricing.promo.amount > 0) {
      orderLineItems.push({
        name: `${pricing.promo.code} (${pricing.promo.percent}% Off)`,
        quantity: '1',
        basePriceMoney: {
          amount: BigInt(Math.round(-pricing.promo.amount * 100)),
          currency: Currency.Cad,
        },
      });
    }
    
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
    const invoiceNumber = invoiceResponse.invoice?.invoiceNumber;
    
    if (!invoiceId) {
      throw new Error('Invoice ID not returned from Square');
    }
    
    console.log('[Square] ✅ Invoice created:', { invoiceId, invoiceNumber });
    
    return { id: invoiceId, orderId, invoiceNumber: invoiceNumber || null };
  } catch (error) {
    console.error('[Square] ❌ Error creating invoice:', error);
    throw new Error(`Failed to create Square invoice: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
