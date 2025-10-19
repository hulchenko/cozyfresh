"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent } from "@/components/ui/card";
import { TESTIMONIALS } from "@/lib/constants";
import Autoplay from "embla-carousel-autoplay";
import { QuoteIcon, StarIcon } from "@/components/icons";

export function TestimonialsSection() {
  return (
    <section className="py-12" aria-labelledby="testimonials-heading">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <h2
            id="testimonials-heading"
            className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4"
          >
            Happy <span className="text-neon-mint-400">Clients</span>
          </h2>
          <p className="text-light-muted text-lg max-w-2xl mx-auto">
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
              {TESTIMONIALS.map((testimonial, index) => (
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
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <StarIcon key={i} />
                        ))}
                      </div>

                      {/* Testimonial Text */}
                      <blockquote
                        className="flex-1 text-light-text italic leading-relaxed"
                        aria-label={`Testimonial from ${testimonial.name}`}
                      >
                        &ldquo;{testimonial.text}&rdquo;
                      </blockquote>

                      {/* Author Info */}
                      <div className="flex items-center gap-4 pt-4 border-t border-dark-border">
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-neon-mint-400 to-neon-mint-400Light flex items-center justify-center text-white font-semibold shadow-md">
                          {testimonial.avatar}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-light-text">
                            {testimonial.name}
                          </div>
                          <div className="text-sm text-light-muted">
                            {testimonial.role}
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
