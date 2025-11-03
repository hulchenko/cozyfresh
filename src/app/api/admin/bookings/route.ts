import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { getBookingsByStatus } from '@/lib/booking-service';
import { BookingStatus } from '@/types/database';

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as BookingStatus;

    if (!status || !['active', 'completed', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status parameter' },
        { status: 400 }
      );
    }

    const bookings = await getBookingsByStatus(status);

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error('[Admin API] Error fetching bookings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

