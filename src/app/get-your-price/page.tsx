import type { Metadata } from "next";
import { PriceCard } from "@/components/landing/PriceCard";
import { QuestionSection } from "@/components/landing/QuestionSection";
import { ReviewCarousel } from "@/components/landing/ReviewCarousel";
import { StickyCta } from "@/components/landing/StickyCta";
import { TeamIntro } from "@/components/landing/TeamIntro";
import { reviews } from "@/lib/reviews";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { LANDING } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { Text } from "@/components/ui/text";

export const metadata: Metadata = {
  title: "Calgary Home Cleaning, Priced Upfront",
  description: `Professional home cleaning in Calgary from ${PRICING_DISPLAY.minimumCharge}. See your price before you book.`,
  alternates: { canonical: "/get-your-price" },
};

export default function GetYourPricePage() {
  return (
    <div className="bg-background text-foreground">
      <div className={cn(LANDING.column, "space-y-6 pb-8 pt-24")}>
        <Text
          role="subheading"
          as="h1"
          className="text-balance font-bold text-inherit"
        >
          Glad you&apos;re here.{" "}
          <span className="text-primary">Let&apos;s find your price.</span>
        </Text>
        <PriceCard />
        <TeamIntro />
        <ReviewCarousel reviews={reviews.reviews} />
        <QuestionSection />
      </div>
      <StickyCta />
    </div>
  );
}
