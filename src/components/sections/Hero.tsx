"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative min-h-screen bg-gradient-to-br from-dark-bg via-dark-surface to-dark-elevated overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(74,222,128,0.12),transparent_70%)]"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center min-h-screen py-12">
          {/* Content Side */}
          <div className="space-y-6 lg:max-w-none max-w-4xl mx-auto lg:mx-0 text-center lg:text-left">
            {/* Badge */}
            <div className="inline-flex items-center px-4 py-2 bg-neon-mint-400/10 border border-neon-mint-400/30 rounded-full text-sm font-medium text-neon-mint-400">
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Calgary&apos;s Trusted Cleaning Service
            </div>

            {/* Main Heading */}
            <div className="space-y-3">
              <h1 className="font-headline text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight text-light-text">
                Luxury Cleaning
                <br />
                for Your{" "}
                <span className="text-neon-mint-400 relative">
                  Home
                  <svg
                    className="absolute -bottom-2 left-0 w-full h-3 text-neon-mint-400/40"
                    viewBox="0 0 200 12"
                    fill="none"
                  >
                    <path
                      d="M2 6C50 2 100 2 198 6"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>
              <p className="text-xl text-light-muted leading-relaxed max-w-lg lg:max-w-lg mx-auto lg:mx-0">
                We guarantee a spotless environment every time. Calgary&apos;s
                friendly, ladies-run cleaning service. We treat your place like
                our own.
              </p>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center lg:justify-start space-x-6 py-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-light-text">24hr</div>
                <div className="text-sm text-light-muted">Response Time</div>
              </div>
              <div className="w-px h-12 bg-dark-border"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-light-text">500+</div>
                <div className="text-sm text-light-muted">Homes Cleaned</div>
              </div>
              <div className="w-px h-12 bg-dark-border"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-light-text">4.9★</div>
                <div className="text-sm text-light-muted">Average Rating</div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button size="lg" className="text-lg px-8 py-6 shadow-lg" asChild>
                <Link href="/contact">
                  Book Your Cleaning
                  <svg
                    className="ml-2 w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 8l4 4m0 0l-4 4m4-4H3"
                    />
                  </svg>
                </Link>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="text-lg px-8 py-6"
                asChild
              >
                <a href="tel:+18255611781">
                  <svg
                    className="mr-2 w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                    />
                  </svg>
                  Call Now
                </a>
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center lg:justify-start space-x-4 pt-2">
              <div className="flex items-center text-sm text-light-muted">
                <svg
                  className="w-4 h-4 mr-2 text-neon-mint-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Insured & Bonded
              </div>
              <div className="flex items-center text-sm text-light-muted">
                <svg
                  className="w-4 h-4 mr-2 text-neon-mint-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Eco-Friendly Products
              </div>
            </div>
          </div>

          {/* Visual Side - Modern Image Grid */}
          <div className="relative lg:block hidden">
            <div className="relative w-full h-[600px]">
              {/* Main Hero Image */}
              <div className="absolute top-0 right-0 w-80 h-96 rounded-3xl overflow-hidden shadow-2xl transform rotate-3">
                <img
                  src="/images/img-9.jpeg"
                  alt="Professional cleaning service in Calgary"
                  className="w-full h-full object-cover"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>

              {/* Secondary Images */}
              <div className="absolute top-20 left-0 w-48 h-64 rounded-2xl overflow-hidden shadow-xl transform -rotate-6">
                <img
                  src="/images/img-3.jpeg"
                  alt="Clean kitchen after professional service"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              <div className="absolute bottom-0 left-20 w-56 h-40 rounded-2xl overflow-hidden shadow-xl transform rotate-2">
                <img
                  src="/images/img-6.jpeg"
                  alt="Spotless bathroom cleaning"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>

              {/* Floating Elements */}
              <div className="absolute top-32 right-16 w-16 h-16 bg-neon-mint-400/20 rounded-full blur-xl animate-pulse"></div>
              <div className="absolute bottom-32 left-8 w-12 h-12 bg-bright-sage-300/20 rounded-full blur-lg animate-pulse delay-1000"></div>

              {/* Quality Badge */}
              <div className="absolute bottom-16 right-8 bg-dark-elevated rounded-2xl p-4 shadow-2xl border border-dark-border">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-fresh-yellow rounded-full flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-dark-bg"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-light-text">
                      Quality Guaranteed
                    </div>
                    <div className="text-sm text-light-muted">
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
