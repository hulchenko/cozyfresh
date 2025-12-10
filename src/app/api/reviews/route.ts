import { NextResponse } from 'next/server';
import { getBusinessReviews } from '@/lib/google-business-profile';
import { fallbackReviews } from '@/lib/fallbackReviews';
import type { ReviewsSummary } from '@/types/reviews';

const CACHE_DURATION = 24 * 60 * 60 * 1000;
let cachedData: { data: ReviewsSummary; timestamp: number } | null = null;

function isQuotaError(error: Error): boolean {
  if (error.message.includes('quota')) {
    return true;
  }
  
  const apiError = error as { response?: { data?: { error?: { details?: Array<{ reason?: string }> } } } };
  return apiError.response?.data?.error?.details?.some((d) => d.reason === 'RATE_LIMIT_EXCEEDED') ?? false;
}

export async function GET() {
  try {
    if (cachedData && Date.now() - cachedData.timestamp < CACHE_DURATION) {
      console.log('[Reviews API] ✅ Returning cached data');
      return NextResponse.json(cachedData.data);
    }

    const accountName = process.env.GOOGLE_BUSINESS_ACCOUNT_NAME;
    const locationName = process.env.GOOGLE_BUSINESS_LOCATION_NAME;

    if (!accountName || !locationName) {
      console.log('[Reviews API] ⚠️ Account/Location not configured, using fallback');
      return NextResponse.json(fallbackReviews);
    }

    console.log('[Reviews API] 🔄 Fetching reviews from Google Business Profile API');
    const reviewsData = await getBusinessReviews();

    if (!reviewsData || !reviewsData.reviews || reviewsData.reviews.length === 0) {
      console.warn('[Reviews API] ⚠️ No reviews found, using fallback');
      return NextResponse.json(fallbackReviews);
    }

    const transformedData: ReviewsSummary = {
      averageRating: reviewsData.rating,
      totalReviews: reviewsData.reviewCount,
      reviews: reviewsData.reviews,
    };

    cachedData = {
      data: transformedData,
      timestamp: Date.now(),
    };

    console.log('[Reviews API] ✅ Successfully fetched and cached reviews');
    console.log('[Reviews API] 📊 Rating:', transformedData.averageRating, '| Reviews:', transformedData.totalReviews);
    return NextResponse.json(transformedData);
  } catch (error) {
    if (error instanceof Error && isQuotaError(error)) {
      console.warn('[Reviews API] ⚠️ API quota not approved yet, using fallback reviews');
    } else {
      console.error('[Reviews API] ❌ Error fetching reviews:', error instanceof Error ? error.message : 'Unknown error');
    }
    return NextResponse.json(fallbackReviews);
  }
}

