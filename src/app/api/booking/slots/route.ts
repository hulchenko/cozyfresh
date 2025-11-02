import { NextRequest, NextResponse } from 'next/server';
import { getAvailableSlots } from '@/lib/calcom-client';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const dateParam = searchParams.get('date');

    if (!dateParam) {
      return NextResponse.json(
        { error: 'Date parameter is required' },
        { status: 400 }
      );
    }

    const date = new Date(dateParam);
    
    if (isNaN(date.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format' },
        { status: 400 }
      );
    }

    const slots = await getAvailableSlots(date);

    return NextResponse.json({ slots });
  } catch (error) {
    console.error('[Slots API] Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch available slots',
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: process.env.NODE_ENV === 'development' && error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}

