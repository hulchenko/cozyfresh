import { NextRequest, NextResponse } from 'next/server';
import { getBookingByToken, cancelBooking } from '@/lib/booking-service';
import { sendCancellationEmail } from '@/lib/email-service';

// GET - Fetch booking details by token
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Cancellation token is required' },
        { status: 400 }
      );
    }

    const booking = await getBookingByToken(token);

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ booking });
  } catch (error) {
    console.error('[Cancel API] Error fetching booking:', error);
    return NextResponse.json(
      { error: 'Failed to fetch booking' },
      { status: 500 }
    );
  }
}

// POST - Cancel booking
export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json(
        { error: 'Cancellation token is required' },
        { status: 400 }
      );
    }

    // Fetch booking
    const booking = await getBookingByToken(token);

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Check if already cancelled
    if (booking.status === 'cancelled') {
      return NextResponse.json(
        { error: 'Booking is already cancelled' },
        { status: 400 }
      );
    }

    // Cancel the booking
    const cancelledBooking = await cancelBooking(booking.id);

    console.log('[Cancel API] Booking cancelled:', booking.id);

    // Send cancellation email to customer
    try {
      await sendCancellationEmail(cancelledBooking);
      console.log('[Cancel API] Cancellation email sent to:', cancelledBooking.customer_email);
    } catch (error) {
      console.error('[Cancel API] Failed to send cancellation email:', error);
      // Don't fail the cancellation if email fails
    }

    // Send admin notification
    try {
      const { sendAdminCancellationNotification } = await import('@/lib/email-service');
      await sendAdminCancellationNotification(cancelledBooking);
      console.log('[Cancel API] Admin cancellation notification sent');
    } catch (error) {
      console.error('[Cancel API] Failed to send admin notification:', error);
      // Don't fail the cancellation if email fails
    }

    return NextResponse.json({
      success: true,
      booking: cancelledBooking,
    });
  } catch (error) {
    console.error('[Cancel API] Error cancelling booking:', error);
    return NextResponse.json(
      { error: 'Failed to cancel booking' },
      { status: 500 }
    );
  }
}

