import { StarIcon } from "@/components/icons";

export function StarRating({ rating }: { rating: number }) {
  return (
    <div
      className="flex gap-1 text-highlight"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: rating }, (_, i) => (
        <StarIcon key={i} className="size-4" />
      ))}
    </div>
  );
}
