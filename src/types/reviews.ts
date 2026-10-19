interface Review {
  author: string;
  rating: number;
  text: string;
  date: string;
  verified: boolean;
  profilePhoto?: string | null;
  source?: "google" | "instagram";
}

export interface ReviewsSummary {
  averageRating: number;
  totalReviews: number;
  reviews: Review[];
}
