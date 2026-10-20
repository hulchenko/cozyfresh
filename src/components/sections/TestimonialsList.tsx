"use client";

import { useState } from "react";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { getInitials, getReviewSourceLabel } from "@/lib/reviews";
import type { ReviewsSummary } from "@/types/reviews";
import { cn } from "@/lib/utils";

const MOBILE_PREVIEW_COUNT = 2;
const DESKTOP_PREVIEW_COUNT = 6;

export function TestimonialsList({
  reviews,
}: {
  reviews: ReviewsSummary["reviews"];
}) {
  const [expanded, setExpanded] = useState(false);

  const hasMoreOnMobile = reviews.length > MOBILE_PREVIEW_COUNT;
  const hasMoreOnDesktop = reviews.length > DESKTOP_PREVIEW_COUNT;
  const showReviewToggle = expanded || hasMoreOnMobile;
  const hideToggleOnDesktop = !expanded && !hasMoreOnDesktop;
  const toggleLabel = expanded ? "Show fewer reviews" : "Show more reviews";

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-3 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review, index) => {
          const pastMobilePreview = index >= MOBILE_PREVIEW_COUNT;
          const pastDesktopPreview = index >= DESKTOP_PREVIEW_COUNT;
          const hideOnMobile = !expanded && pastMobilePreview;
          const hideOnDesktop = !expanded && pastDesktopPreview;

          return (
            <figure
              key={`${review.author}-${review.date}`}
              className={cn(
                "rounded-2xl border border-border bg-card p-4 sm:p-6",
                hideOnMobile && "max-md:hidden",
                hideOnDesktop && "md:hidden"
              )}
            >
              <StarRating rating={review.rating} className="[&_svg]:size-4" />
              <blockquote className="my-3 text-sm sm:text-[15px] leading-relaxed text-foreground">
                {review.text}
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {getInitials(review.author)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-foreground">
                    {review.author}
                  </span>
                  <span className="block text-[13px] text-muted-foreground">
                    {getReviewSourceLabel(review.source)}
                  </span>
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {showReviewToggle && (
        <div
          className={cn(
            "mt-4 flex justify-center sm:mt-8",
            hideToggleOnDesktop && "md:hidden"
          )}
        >
          <Button
            type="button"
            variant="outline"
            className="h-11 px-6"
            aria-expanded={expanded}
            onClick={() => setExpanded((open) => !open)}
          >
            {toggleLabel}
          </Button>
        </div>
      )}
    </>
  );
}
