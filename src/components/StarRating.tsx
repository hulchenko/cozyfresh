import { StarIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  className?: string;
}

export function StarRating({ rating, className }: StarRatingProps) {
  return (
    <div
      className={cn("flex gap-1 text-highlight", className)}
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: rating }, (_, i) => (
        <StarIcon key={i} className="size-4" />
      ))}
    </div>
  );
}
