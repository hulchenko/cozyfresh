export interface Review {
  author: string;
  rating: number;
  text: string;
  date: string;
  verified: boolean;
  profilePhoto?: string | null;
}

export interface ReviewsSummary {
  averageRating: number;
  totalReviews: number;
  reviews: Review[];
}
