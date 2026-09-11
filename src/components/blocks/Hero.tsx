"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CheckIcon,
  ArrowRightIcon,
  UnderlineDecoration,
} from "@/components/icons";
import { MessengerCta } from "@/components/ui/MessengerCta";
import { TYPOGRAPHY, HIGHLIGHT } from "@/lib/styles";
import { GOOGLE_BUSINESS_URL, REVIEWS_DEFAULT_RATING } from "@/lib/constants";
import type { ReviewsSummary } from "@/types/reviews";

export function Hero() {
  const [reviews, setReviews] = useState<ReviewsSummary | null>(null);

  useEffect(() => {
    fetch("/api/reviews")
      .then((res) => res.json())
      .then((data) => setReviews(data))
      .catch((err) => console.error("Failed to fetch reviews:", err));
  }, []);

  const rating = reviews?.averageRating || REVIEWS_DEFAULT_RATING;
  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-background via-card to-popover">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(74,222,128,0.12),transparent_70%)]"></div>

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid min-h-screen items-center gap-8 py-24 lg:grid-cols-2 lg:py-12">
          {/* Content Side */}
          <div className="mx-auto max-w-4xl space-y-6 text-center lg:mx-0 lg:max-w-none lg:text-left">
            {/* Badge */}
            <div
              className={`inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-primary ${TYPOGRAPHY.badge}`}
            >
              <CheckIcon className="mr-2 h-4 w-4" />
              Calgary&apos;s Trusted Cleaning Service
            </div>

            {/* Main Heading */}
            <div className="space-y-3">
              <h1 className={`${TYPOGRAPHY.h1} text-foreground`}>
                Luxury Cleaning
                <br />
                for Your{" "}
                <span className={`${HIGHLIGHT.wrapper} text-primary`}>
                  Home
                  <UnderlineDecoration className={HIGHLIGHT.underline} />
                </span>
              </h1>
              <p
                className={`${TYPOGRAPHY.bodyLarge} mx-auto max-w-lg lg:mx-0 lg:max-w-lg`}
              >
                We guarantee a spotless environment every time. Calgary&apos;s
                friendly, women-run cleaning service. We treat your place like
                our own.
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center space-x-6 py-3 lg:justify-start">
              <div className="text-center">
                <div className={TYPOGRAPHY.stat}>100%</div>
                <div className={TYPOGRAPHY.bodySmall}>Woman-Owned</div>
              </div>
              <div className="h-12 w-px bg-border"></div>
              <div className="text-center">
                <div className={TYPOGRAPHY.stat}>500+</div>
                <div className={TYPOGRAPHY.bodySmall}>Homes Cleaned</div>
              </div>
              <div className="h-12 w-px bg-border"></div>
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center transition-opacity hover:opacity-80"
              >
                <div className={TYPOGRAPHY.stat}>{rating}★</div>
                <div className={TYPOGRAPHY.bodySmall}>Google Reviews</div>
              </a>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center lg:justify-start">
              <Button
                size="lg"
                className="h-14 w-full px-8 text-lg shadow-lg sm:w-64"
                asChild
              >
                <Link href="/book-service">
                  Book Your Cleaning
                  <ArrowRightIcon className="ml-2" />
                </Link>
              </Button>
              <MessengerCta />
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center space-x-4 pt-2 lg:justify-start">
              <div className="flex items-center text-base text-muted-foreground">
                <CheckIcon className="mr-2 h-4 w-4 text-primary" />
                Insured & Bonded
              </div>
              <div className="flex items-center text-base text-muted-foreground">
                <CheckIcon className="mr-2 h-4 w-4 text-primary" />
                Professional Equipment
              </div>
            </div>
          </div>

          {/* Visual Side - Modern Image Grid */}
          <div className="relative hidden lg:block">
            <div className="relative h-[600px] w-full">
              {/* Main Hero Image */}
              <div className="absolute right-0 top-0 h-96 w-80 rotate-3 transform overflow-hidden rounded-3xl shadow-2xl">
                <Image
                  src="/images/img-1.webp"
                  alt="Professional cleaning service in Calgary"
                  fill
                  className="object-cover"
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 768px) 100vw, 320px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>

              {/* Secondary Images */}
              <div className="absolute left-0 top-20 h-64 w-56 -rotate-6 transform overflow-hidden rounded-2xl shadow-xl">
                <Image
                  src="/images/img-2.webp"
                  alt="Clean kitchen after professional service"
                  fill
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, 224px"
                />
              </div>

              <div className="absolute bottom-0 left-20 h-48 w-64 rotate-2 transform overflow-hidden rounded-2xl shadow-xl">
                <Image
                  src="/images/img-3.webp"
                  alt="Spotless bathroom cleaning"
                  fill
                  loading="lazy"
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 256px"
                />
              </div>

              {/* Floating Elements */}
              <div className="absolute right-16 top-32 h-16 w-16 animate-pulse rounded-full bg-primary/20 blur-xl"></div>
              <div className="absolute bottom-32 left-8 h-12 w-12 animate-pulse rounded-full bg-primary-light/20 blur-lg delay-1000"></div>

              {/* Quality Badge */}
              <div className="absolute bottom-16 right-8 rounded-2xl border border-border bg-popover p-4 shadow-2xl">
                <div className="flex items-center space-x-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
                    <CheckIcon className="h-6 w-6 text-accent-foreground" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">
                      Quality Guaranteed
                    </div>
                    <div className="text-base text-muted-foreground">
                      100% Satisfaction
                    </div>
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
