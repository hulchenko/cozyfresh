"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CheckIcon,
  ArrowRightIcon,
  PhoneIcon,
  UnderlineDecoration,
} from "@/components/icons";
import { TYPOGRAPHY, HIGHLIGHT } from "@/lib/styles";
import { trackPhoneClick } from "@/lib/analytics";
import { GOOGLE_BUSINESS_URL, REVIEWS_DEFAULT_RATING } from "@/lib/constants";
import type { ReviewsSummary } from "@/types/reviews";

export function Hero() {
  const [reviews, setReviews] = useState<ReviewsSummary | null>(null);

  useEffect(() => {
    fetch('/api/reviews')
      .then((res) => res.json())
      .then((data) => setReviews(data))
      .catch((err) => console.error('Failed to fetch reviews:', err));
  }, []);

  const rating = reviews?.averageRating || REVIEWS_DEFAULT_RATING;
  return (
    <section className="relative min-h-screen bg-gradient-to-br from-dark-bg via-dark-surface to-dark-elevated overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(74,222,128,0.12),transparent_70%)]"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center min-h-screen py-24 lg:py-12">
          {/* Content Side */}
          <div className="space-y-6 lg:max-w-none max-w-4xl mx-auto lg:mx-0 text-center lg:text-left">
            {/* Badge */}
            <div className={`inline-flex items-center px-4 py-2 bg-neon-mint-400/10 border border-neon-mint-400/30 rounded-full text-neon-mint-400 ${TYPOGRAPHY.badge}`}>
              <CheckIcon className="w-4 h-4 mr-2" />
              Calgary&apos;s Trusted Cleaning Service
            </div>

            {/* Main Heading */}
            <div className="space-y-3">
              <h1 className={`${TYPOGRAPHY.h1} text-light-text`}>
                Luxury Cleaning
                <br />
                for Your{" "}
                <span className={`${HIGHLIGHT.wrapper} text-neon-mint-400`}>
                  Home
                  <UnderlineDecoration className={HIGHLIGHT.underline} />
                </span>
              </h1>
              <p className={`${TYPOGRAPHY.bodyLarge} max-w-lg lg:max-w-lg mx-auto lg:mx-0`}>
                We guarantee a spotless environment every time. Calgary&apos;s
                friendly, women-run cleaning service. We treat your place like
                our own.
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center lg:justify-start space-x-6 py-3">
              <div className="text-center">
                <div className={TYPOGRAPHY.stat}>100%</div>
                <div className={TYPOGRAPHY.bodySmall}>Woman-Owned</div>
              </div>
              <div className="w-px h-12 bg-dark-border"></div>
              <div className="text-center">
                <div className={TYPOGRAPHY.stat}>500+</div>
                <div className={TYPOGRAPHY.bodySmall}>Homes Cleaned</div>
              </div>
              <div className="w-px h-12 bg-dark-border"></div>
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center hover:opacity-80 transition-opacity"
              >
                <div className={TYPOGRAPHY.stat}>
                  {rating}★
                </div>
                <div className={TYPOGRAPHY.bodySmall}>
                  Google Reviews
                </div>
              </a>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" className="text-lg px-8 py-6 shadow-lg" asChild>
                <Link href="/book-service">
                  Book Your Cleaning
                  <ArrowRightIcon className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 py-6"
                asChild
              >
                <a href="tel:+18255611781" onClick={trackPhoneClick}>
                  <PhoneIcon className="mr-2 w-5 h-5" />
                  Call Now
                </a>
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center lg:justify-start space-x-4 pt-2">
              <div className="flex items-center text-[15px] text-light-muted">
                <CheckIcon className="w-4 h-4 mr-2 text-neon-mint-400" />
                Insured & Bonded
              </div>
              <div className="flex items-center text-[15px] text-light-muted">
                <CheckIcon className="w-4 h-4 mr-2 text-neon-mint-400" />
                Professional Equipment
              </div>
            </div>
          </div>

          {/* Visual Side - Modern Image Grid */}
          <div className="relative lg:block hidden">
            <div className="relative w-full h-[600px]">
              {/* Main Hero Image */}
              <div className="absolute top-0 right-0 w-80 h-96 rounded-3xl overflow-hidden shadow-2xl transform rotate-3">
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
                      <div className="absolute top-20 left-0 w-56 h-64 rounded-2xl overflow-hidden shadow-xl transform -rotate-6">
                        <Image
                          src="/images/img-2.webp"
                          alt="Clean kitchen after professional service"
                          fill
                          loading="lazy"
                          sizes="(max-width: 768px) 100vw, 224px"
                        />
                      </div>

                      <div className="absolute bottom-0 left-20 w-64 h-48 rounded-2xl overflow-hidden shadow-xl transform rotate-2">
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
              <div className="absolute top-32 right-16 w-16 h-16 bg-neon-mint-400/20 rounded-full blur-xl animate-pulse"></div>
              <div className="absolute bottom-32 left-8 w-12 h-12 bg-bright-sage-300/20 rounded-full blur-lg animate-pulse delay-1000"></div>

              {/* Quality Badge */}
              <div className="absolute bottom-16 right-8 bg-dark-elevated rounded-2xl p-4 shadow-2xl border border-dark-border">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-fresh-yellow rounded-full flex items-center justify-center">
                  <CheckIcon className="w-6 h-6 text-dark-bg" />
                </div>
                <div>
                  <div className="font-semibold text-light-text">
                    Quality Guaranteed
                  </div>
                  <div className="text-[15px] text-light-muted">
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
