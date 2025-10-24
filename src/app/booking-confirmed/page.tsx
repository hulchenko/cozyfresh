import { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CheckIcon } from "@/components/icons";
import { COMPANY_PHONE_DISPLAY } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Booking Confirmed",
  description: "Your cleaning service booking has been received. We'll contact you within 24 hours to confirm.",
  robots: "noindex", // Don't index confirmation pages
};

export default function BookingConfirmedPage() {
  return (
    <section className="relative bg-gradient-to-b from-dark-bg via-dark-surface to-dark-bg py-12 sm:py-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Success Icon */}
        <div className="mb-8 flex justify-center">
          <div className="w-20 h-20 rounded-full bg-neon-mint-400/10 border-2 border-neon-mint-400 flex items-center justify-center">
            <CheckIcon className="w-10 h-10 text-neon-mint-400" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl font-bold font-headline mb-4">
          Booking Request{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-mint-400 to-fresh-yellow">
            Received!
          </span>
        </h1>

        <p className="text-xl text-light-text mb-8">
          Thank you for choosing COZYFRESH!
        </p>

        {/* Confirmation Message */}
        <div className="bg-dark-elevated border border-neon-mint-400/20 rounded-2xl p-8 mb-8 text-left">
          <h2 className="text-lg font-semibold text-light-text mb-4">
            📧 Confirmation Email Sent
          </h2>
          <p className="text-light-muted mb-6">
            We&apos;ve received your booking request and sent a confirmation email to your inbox.
          </p>

          <h2 className="text-lg font-semibold text-light-text mb-3">
            What Happens Next:
          </h2>
          <ul className="space-y-3 text-light-muted">
            <li className="flex items-start">
              <span className="text-neon-mint-400 mr-3 mt-0.5">•</span>
              <span>
                <strong className="text-light-text">We&apos;ll review your request</strong> within 24 hours
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-neon-mint-400 mr-3 mt-0.5">•</span>
              <span>
                <strong className="text-light-text">We&apos;ll call you</strong> to confirm the appointment and discuss your cleaning needs
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-neon-mint-400 mr-3 mt-0.5">•</span>
              <span>
                <strong className="text-light-text">You&apos;ll receive a calendar invitation</strong> once everything is confirmed
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-neon-mint-400 mr-3 mt-0.5">•</span>
              <span>
                <strong className="text-light-text">We&apos;ll provide an accurate quote</strong> based on your property details
              </span>
            </li>
          </ul>
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="text-lg px-8" asChild>
            <Link href="/">
              Back to Home
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="text-lg px-8" asChild>
            <Link href="/faq">
              View FAQ
            </Link>
          </Button>
        </div>

        {/* Footer Message */}
        <p className="mt-8 text-sm text-light-muted">
          We look forward to making your space sparkle! ✨
        </p>
      </div>
    </section>
  );
}

