"use client";

import { useEffect, useRef, useState } from "react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { useEmblaSelector } from "@/hooks/useEmblaSelector";
import { StarRating } from "@/components/StarRating";
import type { ReviewsSummary } from "@/types/reviews";
import { getInitials, getReviewSourceLabel } from "@/lib/reviews";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Text, textRoles } from "@/components/ui/text";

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
          <StarRating rating={review.rating} />
          <blockquote
            ref={quoteRef}
            data-expanded={expandedState}
            className={cn(
              textRoles.small.classes,
              "text-foreground",
              isCollapsed && COLLAPSED_LINES
            )}
          >
            “{review.text}”
          </blockquote>
          {canExpand && (
            <Button
              variant="link"
              className={cn("self-start", textRoles.controlSmall.classes)}
              aria-expanded={expanded}
              onClick={() => setExpanded((open) => !open)}
            >
              {toggleLabel}
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <Text
            role="badge"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
          >
            {getInitials(review.author)}
          </Text>
          <Text role="small" className="leading-tight">
            <Text
              role="small"
              as="span"
              className="block font-semibold text-foreground"
            >
              {review.author}
            </Text>
            <span className="block">{getReviewSourceLabel(review.source)}</span>
          </Text>
        </div>
      </CardContent>
    </Card>
  );
}

export function ReviewCarousel({ reviews }: { reviews: Review[] }) {
  const hasMultipleReviews = reviews.length > 1;
  const [api, setApi] = useState<CarouselApi>();
  const selected = useEmblaSelector(
    api,
    (embla) => embla.selectedScrollSnap(),
    0
  );

  return (
    <section className="min-h-56" aria-labelledby="reviews-heading">
      <Text
        role="body"
        as="h2"
        id="reviews-heading"
        className="mb-3 font-bold text-inherit"
      >
        What clients say
      </Text>

      <Carousel
        opts={{ align: "start" }}
        setApi={setApi}
        aria-label="Customer reviews"
      >
        <CarouselContent className="-ml-2.5">
          {reviews.map((review, index) => (
            <CarouselItem
              key={`${review.author}-${index}`}
              // eslint-disable-next-line no-restricted-syntax -- card width in the review carousel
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
