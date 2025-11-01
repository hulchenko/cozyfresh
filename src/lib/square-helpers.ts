/**
 * Square API Helper Functions
 * Utilities for working with Square customer data and Cal.com bookings
 */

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
  
  // Build extras list (Add-Ons)
  const extras = [];
  if (responses?.basement === 'yes' || responses?.basement === 'true') extras.push('Basement');
  if (responses?.insideCabinets === 'yes' || responses?.insideCabinets === 'true') extras.push('Inside Cabinets');
  if (responses?.ceilingFans === 'yes' || responses?.ceilingFans === 'true') extras.push('Ceiling Fans');
  if (responses?.blindsCurtains === 'yes' || responses?.blindsCurtains === 'true') extras.push('Blinds/Curtains');
  if (responses?.balconyPatio === 'yes' || responses?.balconyPatio === 'true') extras.push('Balcony/Patio');
  if (responses?.garbageDisposal === 'yes' || responses?.garbageDisposal === 'true') extras.push('Garbage Disposal');
  if (responses?.kitchens && responses.kitchens !== '1') extras.push(`${responses.kitchens} Kitchens`);
  if (responses?.windows) extras.push(`${responses.windows} Windows`);
  
  if (extras.length > 0) {
    bookingDetails.push(`Add-Ons: ${extras.join(', ')}`);
  }
  
  // Deep appliance cleaning
  const appliances = [];
  if (responses?.oven === 'yes' || responses?.oven === 'true') appliances.push('Oven');
  if (responses?.refrigerator === 'yes' || responses?.refrigerator === 'true') appliances.push('Refrigerator');
  if (responses?.dishwasher === 'yes' || responses?.dishwasher === 'true') appliances.push('Dishwasher');
  if (responses?.microwave === 'yes' || responses?.microwave === 'true') appliances.push('Microwave');
  
  if (appliances.length > 0) {
    bookingDetails.push(`Deep Appliance Cleaning: ${appliances.join(', ')}`);
  }
  
  // Pet information
  if (responses?.petHairLevel && responses.petHairLevel !== 'None' && responses.petHairLevel !== 'No') {
    bookingDetails.push(`Pets: ${responses.petHairLevel} pet hair`);
  }
  
  // Location/Address
  if (location || responses?.address) {
    bookingDetails.push(`Location: ${location || responses?.address}`);
  }
  
  // Access details (door code, buzzer, key location)
  if (responses?.accessDetails) {
    bookingDetails.push(`Access: ${responses.accessDetails}`);
  }
  
  // Parking instructions
  if (responses?.parking) {
    bookingDetails.push(`Parking: ${responses.parking}`);
  }
  
  // Additional notes
  if (responses?.additionalNotes) {
    bookingDetails.push(`Notes: ${responses.additionalNotes}`);
  }
  
  // Estimated pricing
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

