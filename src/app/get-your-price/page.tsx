import type { Metadata } from "next";
import { PriceCard } from "@/components/landing/PriceCard";
import { QuestionSection } from "@/components/landing/QuestionSection";
import { ReviewCarousel } from "@/components/landing/ReviewCarousel";
import { StickyCta } from "@/components/landing/StickyCta";
import { TeamIntro } from "@/components/landing/TeamIntro";
import { fallbackReviews } from "@/lib/fallbackReviews";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { LANDING } from "@/lib/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Calgary Home Cleaning, Priced Upfront",
  description: `Professional home cleaning in Calgary from ${PRICING_DISPLAY.minimumCharge}. See your price before you book.`,
  alternates: { canonical: "/get-your-price" },
};

export default function GetYourPricePage() {
  return (
    <div className="bg-background text-foreground">
      <div className={cn(LANDING.column, "space-y-6 pb-8 pt-24")}>
        <h1 className="text-balance text-[clamp(1rem,5.3vw,2rem)] font-bold leading-tight tracking-tight">
          Glad you&apos;re here.{" "}
          <span className="text-primary">Let&apos;s find your price.</span>
        </h1>
        <PriceCard />
        <TeamIntro />
        <ReviewCarousel reviews={fallbackReviews.reviews} />
        <QuestionSection />
      </div>
      <StickyCta />
    </div>
  );
}
