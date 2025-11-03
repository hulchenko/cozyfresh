import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { completeBooking } from '@/lib/booking-service';

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Booking ID is required' },
        { status: 400 }
      );
    }

    const booking = await completeBooking(id);

    console.log('[Admin API] Booking completed:', id);

    return NextResponse.json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error('[Admin API] Error completing booking:', error);
    return NextResponse.json(
      { error: 'Failed to complete booking' },
      { status: 500 }
    );
  }
}

