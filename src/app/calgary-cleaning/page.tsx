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
    <div className="theme-light bg-background text-foreground">
      <div className={cn(LANDING.column, "space-y-6 pb-8 pt-24")}>
        <h1 className="text-[27px] font-bold leading-tight tracking-tight sm:text-4xl">
          <span className="block">Calgary home cleaning,</span>
          <span className="block text-primary">priced upfront</span>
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
