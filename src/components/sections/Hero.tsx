"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CheckIcon,
  ArrowRightIcon,
  UnderlineDecoration,
} from "@/components/icons";
import { HeroCarousel } from "@/components/sections/HeroCarousel";
import { useReviews } from "@/hooks/useReviews";
import { TYPOGRAPHY, HIGHLIGHT } from "@/lib/styles";
import { GOOGLE_BUSINESS_URL, REVIEWS_DEFAULT_RATING } from "@/lib/constants";

export function Hero() {
  const reviews = useReviews();

  const rating = reviews?.averageRating || REVIEWS_DEFAULT_RATING;
  return (
    <section className="relative lg:min-h-screen bg-gradient-to-br from-background via-card to-muted overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.12),transparent_70%)]"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-5 lg:gap-8 items-center lg:min-h-screen pt-20 pb-8 sm:py-24 lg:py-12">
          {/* Content Side */}
          <div className="space-y-4 sm:space-y-6 lg:max-w-none max-w-4xl mx-auto lg:mx-0 text-center lg:text-left">
            {/* Badge */}
            <div
              className={`hidden sm:inline-flex items-center px-4 py-2 bg-primary/10 border border-primary/30 rounded-full text-primary ${TYPOGRAPHY.badge}`}
            >
              <CheckIcon className="w-4 h-4 mr-2" />
              Calgary&apos;s Trusted Cleaning Service
            </div>

            {/* Main Heading */}
            <div className="space-y-3">
              <h1 className={`${TYPOGRAPHY.h1} text-foreground`}>
                Your home, in
                <br />
                <span className={`${HIGHLIGHT.wrapper} text-primary`}>
                  careful
                  <UnderlineDecoration className={HIGHLIGHT.underline} />
                </span>{" "}
                hands.
              </h1>
              <p
                className={`${TYPOGRAPHY.bodyLarge} max-w-lg lg:max-w-lg mx-auto lg:mx-0`}
              >
                We show up on time, bring our own supplies, and listen to how
                you like things done.
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center lg:justify-start space-x-6 py-0 sm:py-3">
              <div className="text-center">
                <div className={TYPOGRAPHY.stat}>2</div>
                <div className={TYPOGRAPHY.bodySmall}>Of us, every visit</div>
              </div>
              <div className="w-px h-12 bg-border"></div>
              <div className="text-center">
                <div className={TYPOGRAPHY.stat}>500+</div>
                <div className={TYPOGRAPHY.bodySmall}>Homes Cleaned</div>
              </div>
              <div className="w-px h-12 bg-border"></div>
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center hover:opacity-80 transition-opacity"
              >
                <div className={TYPOGRAPHY.stat}>{rating}★</div>
                <div className={TYPOGRAPHY.bodySmall}>Google Reviews</div>
              </a>
            </div>

            {/* CTA Buttons */}
            <div className="mx-auto flex w-full max-w-lg flex-col gap-3 lg:mx-0">
              <Button
                size="lg"
                className="h-auto w-full rounded-xl px-4 py-4 text-lg font-bold shadow-lg sm:py-5 sm:text-xl"
                asChild
              >
                <Link href="/book-service">
                  Pick a day that works
                  <ArrowRightIcon className="ml-2" />
                </Link>
              </Button>
              <div className="flex flex-col items-center gap-3 lg:flex-row lg:flex-wrap lg:items-baseline lg:gap-x-3 lg:gap-y-1">
                <p className="text-center text-sm text-muted-foreground lg:text-left">
                  See your price before you book.
                </p>
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-1 text-base font-medium text-primary hover:underline lg:text-sm"
                >
                  Questions? Ask us below
                  <ChevronDown className="size-4" aria-hidden />
                </Link>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center lg:justify-start gap-2 sm:gap-0 sm:space-x-4 pt-0 sm:pt-2">
              <div className="flex items-center text-sm sm:text-[15px] text-muted-foreground">
                <CheckIcon className="hidden sm:block w-4 h-4 mr-2 text-primary" />
                Insured & Bonded
              </div>
              <span
                aria-hidden="true"
                className="sm:hidden text-muted-foreground/60"
              >
                ·
              </span>
              <div className="flex items-center text-sm sm:text-[15px] text-muted-foreground">
                <CheckIcon className="hidden sm:block w-4 h-4 mr-2 text-primary" />
                Professional Equipment
              </div>
            </div>
          </div>

          {/* Visual Side - Photo Carousel */}
          <div className="relative">
            <HeroCarousel />

            {/* Floating Elements */}
            <div className="absolute top-10 -right-2 w-16 h-16 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
            <div className="absolute bottom-24 -left-2 w-12 h-12 bg-primary/20 rounded-full blur-lg animate-pulse delay-1000"></div>

            {/* Quality Badge */}
            <div className="hidden lg:block absolute bottom-8 -right-4 bg-muted rounded-2xl p-4 shadow-2xl border border-border">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center">
                  <CheckIcon className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">
                    Quality Guaranteed
                  </div>
                  <div className="text-[15px] text-muted-foreground">
                    100% Satisfaction
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
