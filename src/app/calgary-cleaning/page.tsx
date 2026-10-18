import type { Metadata } from "next";
import { PriceCard } from "@/components/landing/PriceCard";
import { QuestionSection } from "@/components/landing/QuestionSection";
import { ReviewCarousel } from "@/components/landing/ReviewCarousel";
import { StickyCta } from "@/components/landing/StickyCta";
import { TeamIntro } from "@/components/landing/TeamIntro";
import { TrustList } from "@/components/landing/TrustList";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { LANDING } from "@/lib/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Calgary Home Cleaning, Priced Upfront",
  description: `Professional home cleaning in Calgary from ${PRICING_DISPLAY.minimumCharge}. See your price before you book.`,
  alternates: { canonical: "/calgary-cleaning" },
};

export default function CalgaryCleaningPage() {
  return (
    <div className="bg-background text-foreground">
      <div className={cn(LANDING.column, "space-y-6 pb-8 pt-24")}>
        <h1 className="whitespace-nowrap text-[clamp(1.125rem,6.2vw,2.25rem)] font-bold leading-tight tracking-tight">
          Home cleaning, <span className="text-primary">priced upfront</span>
        </h1>
        <PriceCard />
        <TeamIntro />
        <TrustList />
        <ReviewCarousel />
        <QuestionSection />
      </div>
      <StickyCta />
    </div>
  );
}
