import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CheckIcon,
  ArrowRightIcon,
  UnderlineDecoration,
} from "@/components/icons";
import { HeroCarousel } from "@/components/sections/HeroCarousel";
import { reviews } from "@/lib/reviews";
import { HIGHLIGHT } from "@/lib/styles";
import { Text, textRoles } from "@/components/ui/text";
import { GOOGLE_BUSINESS_URL } from "@/lib/constants";
import { Container } from "@/components/ui/container";

export function Hero() {
  const rating = reviews.averageRating;
  return (
    <section className="relative lg:min-h-screen bg-linear-to-br from-background via-card to-muted overflow-hidden">
      {/* Background Pattern */}
      {/* eslint-disable-next-line no-restricted-syntax -- soft brand glow behind the hero */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,color-mix(in_srgb,var(--color-primary)_12%,transparent),transparent_70%)]"></div>

      <Container className="relative z-10">
        <div className="grid lg:grid-cols-2 gap-5 lg:gap-8 items-center lg:min-h-screen pt-20 pb-8 sm:py-24 lg:py-12">
          {/* Content Side */}
          <div className="space-y-4 sm:space-y-6 lg:max-w-none max-w-4xl mx-auto lg:mx-0 text-center lg:text-left">
            {/* Badge */}
            <Text
              role="badge"
              as="div"
              className="hidden sm:inline-flex items-center px-4 py-2 bg-primary/10 border border-primary/30 rounded-full text-primary"
            >
              <CheckIcon className="w-4 h-4 mr-2" />
              Calgary&apos;s trusted cleaning service
            </Text>

            {/* Main Heading */}
            <div className="space-y-3">
              <Text role="title">
                Your home, in
                <br />
                <span className={`${HIGHLIGHT.wrapper} text-primary`}>
                  careful
                  <UnderlineDecoration className={HIGHLIGHT.underline} />
                </span>{" "}
                hands.
              </Text>
              <Text
                role="body"
                className="max-w-lg lg:max-w-lg mx-auto lg:mx-0"
              >
                We show up on time, bring our own supplies, and listen to how
                you like things done.
              </Text>
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center lg:justify-start space-x-6 py-0 sm:py-3">
              <div className="text-center">
                <Text role="stat">2</Text>
                <Text role="small">Cleaners at every visit</Text>
              </div>
              <div className="w-px h-12 bg-border"></div>
              <div className="text-center">
                <Text role="stat">500+</Text>
                <Text role="small">Homes cleaned</Text>
              </div>
              <div className="w-px h-12 bg-border"></div>
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center hover:opacity-80 transition-opacity"
              >
                <Text role="stat">{rating}★</Text>
                <Text role="small">Google reviews</Text>
              </a>
            </div>

            {/* CTA Buttons */}
            <div className="mx-auto flex w-full max-w-lg flex-col gap-3 lg:mx-0">
              <Button
                size="lg"
                className="w-full shadow-lift"
                render={<Link href="/book-service" />}
              >
                Pick a day that works
                <ArrowRightIcon className="ml-2" />
              </Button>
              <div className="flex flex-col items-center gap-3 lg:flex-row lg:flex-wrap lg:items-baseline lg:gap-x-3 lg:gap-y-1">
                <Text role="small" className="text-center lg:text-left">
                  See your price before you book.
                </Text>
                <Link
                  href="/#contact"
                  className={`inline-flex items-center gap-1 ${textRoles.controlSmall.classes} font-medium text-primary hover:underline`}
                >
                  Questions? Ask us below
                  <ChevronDown className="size-4" aria-hidden />
                </Link>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="flex items-center justify-center lg:justify-start gap-2 sm:gap-0 sm:space-x-4 pt-0 sm:pt-2">
              <Text role="small" className="flex items-center">
                <CheckIcon className="hidden sm:block w-4 h-4 mr-2 text-primary" />
                Insured and bonded
              </Text>
              <span
                aria-hidden="true"
                className="sm:hidden text-muted-foreground/60"
              >
                ·
              </span>
              <Text role="small" className="flex items-center">
                <CheckIcon className="hidden sm:block w-4 h-4 mr-2 text-primary" />
                Professional equipment
              </Text>
            </div>
          </div>

          {/* Visual Side - Photo Carousel */}
          <div className="relative">
            <HeroCarousel />

            {/* Floating Elements */}
            <div className="absolute top-10 -right-2 w-16 h-16 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
            <div className="absolute bottom-24 -left-2 w-12 h-12 bg-primary/20 rounded-full blur-lg animate-pulse delay-1000"></div>

            {/* Quality Badge */}
            <div className="hidden lg:block absolute bottom-8 -right-4 bg-muted rounded-2xl p-4 shadow-lift border border-border">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center">
                  <CheckIcon className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">
                    Quality guaranteed
                  </div>
                  <Text role="small">100% satisfaction</Text>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
