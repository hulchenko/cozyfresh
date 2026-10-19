"use client";

import { useState } from "react";
import { UnderlineDecoration } from "@/components/icons";
import { StarRating } from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { useReviews } from "@/hooks/useReviews";
import { getInitials, getReviewSourceLabel } from "@/lib/reviews";
import { SECTION, TYPOGRAPHY, HIGHLIGHT } from "@/lib/styles";
import { cn } from "@/lib/utils";

const MOBILE_PREVIEW_COUNT = 2;
const DESKTOP_PREVIEW_COUNT = 6;

export function TestimonialsSection() {
  const summary = useReviews();
  const reviews = summary?.reviews ?? [];
  const [expanded, setExpanded] = useState(false);

  const hasMoreOnMobile = reviews.length > MOBILE_PREVIEW_COUNT;
  const hasMoreOnDesktop = reviews.length > DESKTOP_PREVIEW_COUNT;
  const showReviewToggle = expanded || hasMoreOnMobile;
  const hideToggleOnDesktop = !expanded && !hasMoreOnDesktop;
  const toggleLabel = expanded ? "Show fewer reviews" : "Show more reviews";

  return (
    <section className="py-12" aria-labelledby="testimonials-heading">
      <div className={SECTION.container}>
        <div className="mb-10 text-center">
          <h2 id="testimonials-heading" className={TYPOGRAPHY.h2}>
            Happy{" "}
            <span className={HIGHLIGHT.wrapper}>
              Clients
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            Don&apos;t just take our word for it. Here&apos;s what our satisfied
            customers have to say about our cleaning services.
          </p>
        </div>

        {summary && (
          <>
            <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review, index) => {
                const pastMobilePreview = index >= MOBILE_PREVIEW_COUNT;
                const pastDesktopPreview = index >= DESKTOP_PREVIEW_COUNT;
                const hideOnMobile = !expanded && pastMobilePreview;
                const hideOnDesktop = !expanded && pastDesktopPreview;

                return (
                  <figure
                    key={`${review.author}-${review.date}`}
                    className={cn(
                      "rounded-2xl border border-border bg-card p-6",
                      hideOnMobile && "max-md:hidden",
                      hideOnDesktop && "md:hidden"
                    )}
                  >
                    <StarRating
                      rating={review.rating}
                      className="[&_svg]:size-4"
                    />
                    <blockquote className="my-3 text-[15px] leading-relaxed text-foreground">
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
                  "mt-8 flex justify-center",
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
        )}
      </div>
    </section>
  );
}
