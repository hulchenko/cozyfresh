"use client";

import { useEffect, useState } from "react";
import { QuoteIcon, StarIcon, UnderlineDecoration } from "@/components/icons";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { SECTION, TYPOGRAPHY, HIGHLIGHT } from "@/lib/styles";
import { REVIEW_TEXT_MAX_LENGTH } from "@/lib/constants";
import Autoplay from "embla-carousel-autoplay";
import type { ReviewsSummary } from "@/types/reviews";

function getInitials(authorName: string): string {
  return authorName
    .split(' ')
    .map(n => n[0])
    .filter(char => char && char !== '.')
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function truncateReviewText(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.slice(0, maxLength).trim() + '...';
}

export function TestimonialsSection() {
  const [reviewsData, setReviewsData] = useState<ReviewsSummary | null>(null);

  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => setReviewsData(data))
      .catch((err) => console.error('Failed to fetch reviews:', err));
  }, []);

  const reviews = reviewsData?.reviews || [];
  return (
    <section className="py-12" aria-labelledby="testimonials-heading">
      <div className={SECTION.container}>
        {/* Header */}
        <div className="text-center mb-10">
          <h2
            id="testimonials-heading"
            className={TYPOGRAPHY.h2}
          >
            Happy <span className={HIGHLIGHT.wrapper}>
              Clients
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            Don&apos;t just take our word for it. Here&apos;s what our satisfied
            customers have to say about our cleaning services.
          </p>
        </div>

        {/* Carousel */}
        <div className="flex justify-center">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            plugins={[
              Autoplay({
                delay: 4000,
              }),
            ]}
            className="w-full max-w-5xl rounded-lg overflow-hidden"
            aria-label="Customer testimonials carousel"
          >
            <CarouselContent className="-ml-4 px-px">
              {reviews.map((review, index) => (
                <CarouselItem
                  key={index}
                  className="pl-4 basis-full md:basis-1/2 lg:basis-1/3"
                >
                  <Card className="w-full h-[420px] bg-gradient-to-br from-dark-elevated to-dark-surface border-neon-mint-400/20">
                    <CardContent className="flex flex-col h-full p-6 space-y-4">
                        {/* Quote Icon */}
                        <div className="text-neon-mint-400/30">
                          <QuoteIcon className="w-6 h-6" />
                        </div>

                        {/* Stars */}
                        <div className="flex gap-1 text-yellow-400">
                          {[...Array(review.rating)].map((_, i) => (
                            <StarIcon key={i} />
                          ))}
                        </div>

                        {/* Review Text */}
                      <blockquote
                          className="flex-1 text-light-text italic leading-relaxed"
                          aria-label={`Review from ${review.author}`}
                      >
                          {truncateReviewText(review.text, REVIEW_TEXT_MAX_LENGTH)}
                      </blockquote>

                      {/* Author Info */}
                      <div className="flex items-center gap-4 pt-4 border-t border-dark-border">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-neon-mint-400 to-neon-mint-400Light flex items-center justify-center text-white font-semibold shadow-md">
                            {getInitials(review.author)}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-light-muted">
                              {review.author}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious
              className="hidden md:flex"
              aria-label="Previous testimonial"
            />
            <CarouselNext
              className="hidden md:flex"
              aria-label="Next testimonial"
            />
          </Carousel>
        </div>
      </div>
    </section>
  );
}
