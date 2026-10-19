import { useEffect, useState } from "react";
import { fallbackReviews } from "@/lib/fallbackReviews";
import type { ReviewsSummary } from "@/types/reviews";

export function useReviews() {
  const [reviews, setReviews] = useState<ReviewsSummary>(fallbackReviews);

  useEffect(() => {
    fetch("/api/reviews")
      .then((res) => res.json())
      .then(setReviews)
      .catch((err) => console.error("Failed to fetch reviews:", err));
  }, []);

  return reviews;
}
