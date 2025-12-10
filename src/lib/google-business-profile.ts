import { google } from 'googleapis';

interface GoogleReview {
  reviewer?: {
    displayName?: string;
    profilePhotoUrl?: string;
  };
  starRating?: number;
  comment?: string;
  createTime?: string;
}

interface GoogleLocation {
  rating?: number;
  reviewCount?: number;
}

interface GoogleReviewsResponse {
  reviews?: GoogleReview[];
}

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;
const ACCOUNT_NAME = process.env.GOOGLE_BUSINESS_ACCOUNT_NAME;
const LOCATION_NAME = process.env.GOOGLE_BUSINESS_LOCATION_NAME;

// TODO: Once Google Business Profile API access is approved:
// 1. Run: node scripts/get-google-business-info.js
// 2. Add the output to .env.local:
//    - GOOGLE_BUSINESS_ACCOUNT_NAME=accounts/{accountId}
//    - GOOGLE_BUSINESS_LOCATION_NAME=accounts/{accountId}/locations/{locationId}
// 3. Restart the dev server
// 4. The API will automatically switch from fallback reviews to live Google reviews

if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
  console.warn('[Google Business Profile] Missing OAuth credentials');
}

if (!ACCOUNT_NAME || !LOCATION_NAME) {
  console.warn('[Google Business Profile] Missing account or location name');
}

function getOAuth2Client() {
  if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
    throw new Error('Google Business Profile OAuth credentials not configured');
  }

  const oauth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    'http://localhost'
  );

  oauth2Client.setCredentials({
    refresh_token: REFRESH_TOKEN,
  });

  return oauth2Client;
}

function formatAuthorName(fullName: string): string {
  if (!fullName || fullName.trim() === '') {
    return 'Anonymous';
  }

  const parts = fullName.trim().split(/\s+/);
  
  if (parts.length === 0) {
    return 'Anonymous';
  }

  if (parts.length === 1) {
    return parts[0];
  }

  const firstName = parts[0];
  const lastName = parts[parts.length - 1];
  
  if (lastName.length === 0) {
    return firstName;
  }

  return `${firstName} ${lastName[0].toUpperCase()}.`;
}

export async function getBusinessReviews() {
  if (!ACCOUNT_NAME || !LOCATION_NAME) {
    throw new Error('Google Business Profile account or location name not configured');
  }

  const auth = getOAuth2Client();
  const mybusinessInfo = google.mybusinessbusinessinformation({
    version: 'v1',
    auth,
  });

  interface LocationsAPI {
    get: (params: { name: string; readMask: string }) => Promise<{ data: GoogleLocation }>;
    reviews: {
      list: (params: { parent: string; pageSize: number }) => Promise<{ data: GoogleReviewsResponse }>;
    };
  }

  const locations = mybusinessInfo.accounts.locations as unknown as LocationsAPI;
  
  const locationResponse = await locations.get({
    name: LOCATION_NAME,
    readMask: 'name,title,rating,reviewCount',
  });

  const location = locationResponse.data;
  const rating = location.rating ?? 0;
  const reviewCount = location.reviewCount ?? 0;

  const reviewsResponse = await locations.reviews.list({
    parent: LOCATION_NAME,
    pageSize: 5,
  });

  const reviewsData = reviewsResponse.data as GoogleReviewsResponse;
  const reviews = reviewsData.reviews ?? [];

  return {
    rating,
    reviewCount,
    reviews: reviews.map((review) => ({
      author: formatAuthorName(review.reviewer?.displayName ?? 'Anonymous'),
      rating: review.starRating ?? 5,
      text: review.comment ?? '',
      date: review.createTime ?? new Date().toISOString(),
      verified: true,
      profilePhoto: review.reviewer?.profilePhotoUrl ?? null,
    })),
  };
}

