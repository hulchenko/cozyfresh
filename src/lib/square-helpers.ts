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

