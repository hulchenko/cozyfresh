import { useEffect, useState } from "react";
import type { ReviewsSummary } from "@/types/reviews";

export function useReviews() {
  const [reviews, setReviews] = useState<ReviewsSummary | null>(null);

  useEffect(() => {
    fetch("/api/reviews")
      .then((res) => res.json())
      .then(setReviews)
      .catch((err) => console.error("Failed to fetch reviews:", err));
  }, []);

  return reviews;
}
