"use client";

import { useEffect, useState } from "react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { StarRating } from "@/components/StarRating";
import { useReviews } from "@/hooks/useReviews";
import { GOOGLE_BUSINESS_URL } from "@/lib/constants";
import { getInitials } from "@/lib/reviews";
import { cn } from "@/lib/utils";

type CarouselApi = UseEmblaCarouselType[1];

const MAX_REVIEWS = 5;

export function ReviewCarousel() {
  const reviews = useReviews()?.reviews.slice(0, MAX_REVIEWS) ?? [];
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!api) return;

    const onSelect = () => setSelectedIndex(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <section className="min-h-56" aria-labelledby="reviews-heading">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="reviews-heading" className="text-base font-bold">
          What clients say
        </h2>
        <a
          href={GOOGLE_BUSINESS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[15px] font-semibold text-primary"
        >
          See all ›
        </a>
      </div>

      <Carousel
        setApi={setApi}
        opts={{ align: "start" }}
        aria-label="Customer reviews"
      >
        <CarouselContent className="-ml-2.5">
          {reviews.map((review) => (
            <CarouselItem key={review.author} className="basis-[76%] pl-2.5">
              <Card className="h-[150px] shadow-none">
                <CardContent className="flex h-full flex-col justify-between p-4">
                  <div className="space-y-1">
                    <StarRating
                      rating={review.rating}
                      className="[&_svg]:size-4"
                    />
                    <blockquote className="line-clamp-3 text-sm leading-normal">
                      “{review.text}”
                    </blockquote>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                      {getInitials(review.author)}
                    </span>
                    <p className="text-[13px] leading-tight text-muted-foreground">
                      <span className="block text-sm font-semibold text-foreground">
                        {review.author}
                      </span>
                      Google review
                    </p>
                  </div>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="mt-2.5 flex justify-center gap-1.5" aria-hidden="true">
        {reviews.map((review, index) => (
          <span
            key={review.author}
            className={cn(
              "h-1.5 rounded-full transition-all",
              index === selectedIndex
                ? "w-4 bg-primary"
                : "w-1.5 bg-muted-foreground/30"
            )}
          />
        ))}
      </div>
    </section>
  );
}
