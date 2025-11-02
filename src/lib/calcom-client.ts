const CAL_COM_API_BASE = 'https://api.cal.com/v2';
const API_KEY = process.env.CAL_COM_API_KEY;
const EVENT_TYPE_ID = process.env.CAL_COM_EVENT_TYPE_ID;

if (!API_KEY || !EVENT_TYPE_ID) {
  console.error('Missing Cal.com environment variables');
}

interface AvailableSlot {
  time: string; // ISO 8601 format
}

export interface TimeSlot {
  time: string; // HH:mm format
  dateTime: string; // ISO 8601 format
}

export interface BookingCreateData {
  eventTypeId: number;
  start: string; // ISO 8601
  responses: {
    name: string;
    email: string;
    attendeePhoneNumber?: string;
    location?: string | { value: string; optionValue: string };
    terms_link?: boolean;
    notes?: string;
    guests?: string[];
  };
  timeZone: string;
  language: string;
  metadata?: Record<string, unknown>;
}

export async function getAvailableSlots(date: Date): Promise<TimeSlot[]> {
  if (!API_KEY || !EVENT_TYPE_ID) {
    throw new Error('Cal.com API not configured');
  }

  try {
    // Get the date string in YYYY-MM-DD format (user's selected date)
    const dateStr = date.toISOString().split('T')[0];
    
    // Create start and end times in UTC for the FULL 24-hour period
    // This ensures we get all slots for the selected calendar date
    const startTime = `${dateStr}T00:00:00Z`;
    const endTime = `${dateStr}T23:59:59Z`;

    const url = new URL(`${CAL_COM_API_BASE}/slots/available`);
    url.searchParams.append('eventTypeId', EVENT_TYPE_ID);
    url.searchParams.append('startTime', startTime);
    url.searchParams.append('endTime', endTime);

    if (process.env.NODE_ENV === 'development') {
      console.log('[Cal.com] Fetching slots for:', dateStr);
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Cal.com] API error:', response.status, response.statusText);
      if (process.env.NODE_ENV === 'development') {
        console.error('[Cal.com] Error details:', errorText);
      }
      throw new Error(`Cal.com API error: ${response.status} ${response.statusText}`);
    }

    const responseData = await response.json();
    
    // Cal.com v2 API returns slots in format: { data: { slots: { "2025-01-15": [{ time: "2025-01-15T09:00:00Z" }] } } }
    // Only get slots for the requested date to avoid duplicates
    const slotsData = responseData.data?.slots || {};
    const requestedDateSlots = slotsData[dateStr] || [];

    if (process.env.NODE_ENV === 'development') {
      console.log('[Cal.com] Found', requestedDateSlots.length, 'slots for', dateStr);
    }

    // Use a Set to track unique times and prevent duplicates
    const seenTimes = new Set<string>();
    const uniqueSlots: TimeSlot[] = [];

    for (const slot of requestedDateSlots) {
      const slotDate = new Date(slot.time);
      
      // Convert to Calgary time (America/Edmonton)
      const calgaryTime = slotDate.toLocaleString('en-CA', {
        timeZone: 'America/Edmonton',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      
      // Only add if we haven't seen this time before
      if (!seenTimes.has(calgaryTime)) {
        seenTimes.add(calgaryTime);
        uniqueSlots.push({
          time: calgaryTime,
          dateTime: slot.time,
        });
      }
    }

    return uniqueSlots;
  } catch (error) {
    console.error('Error fetching available slots:', error);
    throw error;
  }
}

export async function createBooking(bookingData: BookingCreateData) {
  if (!API_KEY) {
    throw new Error('Cal.com API not configured');
  }

  try {
    const url = `${CAL_COM_API_BASE}/bookings?apiKey=${API_KEY}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(bookingData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Cal.com booking error: ${response.status} ${response.statusText} - ${JSON.stringify(errorData)}`
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
}

