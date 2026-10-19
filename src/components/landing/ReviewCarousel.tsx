"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { StarRating } from "@/components/StarRating";
import { useReviews } from "@/hooks/useReviews";
import type { ReviewsSummary } from "@/types/reviews";
import { getInitials, getReviewSourceLabel } from "@/lib/reviews";
import { cn } from "@/lib/utils";

type CarouselApi = UseEmblaCarouselType[1];
type Review = ReviewsSummary["reviews"][number];

const COLLAPSED_LINES = "line-clamp-6";

function ReviewCard({ review }: { review: Review }) {
  const quoteRef = useRef<HTMLQuoteElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);

  useEffect(() => {
    const quote = quoteRef.current;
    if (!quote) return;

    const observer = new ResizeObserver(() => {
      const isExpanded = quote.dataset.expanded === "true";
      if (isExpanded) return;

      const overflowsCollapsedHeight =
        quote.scrollHeight > quote.clientHeight + 1;
      setCanExpand(overflowsCollapsedHeight);
    });
    observer.observe(quote);
    return () => observer.disconnect();
  }, [review.text]);

  const isCollapsed = !expanded;
  const expandedState = expanded ? "true" : "false";
  const toggleLabel = expanded ? "Show less" : "Read more";

  return (
    <Card className="shadow-none">
      <CardContent className="flex flex-col gap-3 p-4">
        <div className="space-y-1">
          <StarRating rating={review.rating} className="[&_svg]:size-4" />
          <blockquote
            ref={quoteRef}
            data-expanded={expandedState}
            className={cn(
              "text-sm leading-normal",
              isCollapsed && COLLAPSED_LINES
            )}
          >
            “{review.text}”
          </blockquote>
          {canExpand && (
            <button
              type="button"
              className="text-sm font-semibold text-primary"
              aria-expanded={expanded}
              onClick={() => setExpanded((open) => !open)}
            >
              {toggleLabel}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
            {getInitials(review.author)}
          </span>
          <p className="text-[13px] leading-tight text-muted-foreground">
            <span className="block text-sm font-semibold text-foreground">
              {review.author}
            </span>
            <span className="block">{getReviewSourceLabel(review.source)}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewCarousel() {
  const reviews = useReviews()?.reviews ?? [];
  const hasMultipleReviews = reviews.length > 1;
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback((embla: NonNullable<CarouselApi>) => {
    setSelected(embla.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!api) return;

    api.on("select", onSelect);
    api.on("reInit", onSelect);

    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api, onSelect]);

  return (
    <section className="min-h-56" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="mb-3 text-base font-bold">
        What clients say
      </h2>

      <Carousel
        opts={{ align: "start" }}
        setApi={setApi}
        aria-label="Customer reviews"
      >
        <CarouselContent className="-ml-2.5">
          {reviews.map((review, index) => (
            <CarouselItem
              key={`${review.author}-${index}`}
              className="basis-[76%] pl-2.5"
            >
              <ReviewCard review={review} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {hasMultipleReviews && (
        <div
          className="mt-3 flex flex-wrap justify-center gap-1.5"
          aria-label="Choose a review"
        >
          {reviews.map((review, index) => {
            const isSelected = index === selected;

            return (
              <button
                key={`${review.author}-${index}`}
                type="button"
                aria-label={`Show review ${index + 1} of ${reviews.length}`}
                aria-current={isSelected ? "true" : undefined}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  isSelected ? "w-4 bg-primary" : "w-1.5 bg-border"
                )}
                onClick={() => api?.scrollTo(index)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
