"use client";

import { CheckIcon, UnderlineDecoration } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { HIGHLIGHT, TYPOGRAPHY } from "@/lib/styles";
import { formatEstimatedTime } from "@/lib/pricing-calculator";
import Link from "next/link";
import { Suspense, useEffect, useState, useRef } from "react";

function BookingConfirmedContent() {
  const hasProcessedStorage = useRef(false);
  const [bookingData, setBookingData] = useState<{
    attendeeName: string;
    email: string;
    location: string;
    bookingDate: string;
    estimatedTotal: number;
    billableHours: number;
    cancellationToken: string;
    frequency?: string;
  } | null>(null);
  const [hasCheckedStorage, setHasCheckedStorage] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  /* eslint-disable */
  useEffect(() => {
    if (hasProcessedStorage.current) {
      return;
    }

    hasProcessedStorage.current = true;

    try {
      const storedData = sessionStorage.getItem("bookingConfirmation");

      if (!storedData) {
        setBookingData({
          attendeeName: "Valued Customer",
          email: "",
          location: "",
          bookingDate: "",
          estimatedTotal: 0,
          billableHours: 0,
          cancellationToken: "",
        });
        setUsingFallback(true);
        setHasCheckedStorage(true);
        return;
      }

      const parsed = JSON.parse(storedData);

      const data = {
        attendeeName: parsed.name || "Valued Customer",
        email: parsed.email || "",
        location: parsed.address || "",
        bookingDate: parsed.date || "",
        estimatedTotal: parsed.estimatedTotal || 0,
        billableHours: parsed.billableHours || 0,
        cancellationToken: parsed.cancellationToken || "",
        frequency: parsed.frequency || "",
      };

      setBookingData(data);
      setUsingFallback(false);
      setHasCheckedStorage(true);

      sessionStorage.removeItem("bookingConfirmation");
    } catch (error) {
      console.error("[Booking Confirmed] Error parsing sessionStorage:", error);
      setBookingData({
        attendeeName: "Valued Customer",
        email: "",
        location: "",
        bookingDate: "",
        estimatedTotal: 0,
        billableHours: 0,
        cancellationToken: "",
      });
      setUsingFallback(true);
      setHasCheckedStorage(true);
    }
  }, []);
  /* eslint-enable */

  if (!bookingData || !hasCheckedStorage) {
    return null;
  }

  const {
    attendeeName,
    email,
    location,
    bookingDate,
    estimatedTotal,
    billableHours,
    cancellationToken,
    frequency,
  } = bookingData;

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return null;
    const date = new Date(dateStr + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formattedDate = formatDate(bookingDate);
  const cancelUrl = cancellationToken ? `/cancel/${cancellationToken}` : null;

  return (
    <section className="relative bg-gradient-to-b from-background via-card to-background min-h-screen pt-28 pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Success Icon */}
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
            <CheckIcon className="w-8 h-8 text-primary" />
          </div>
        </div>

        {/* Heading */}
        <h1 className={TYPOGRAPHY.h2}>
          Request{" "}
          <span className={HIGHLIGHT.wrapper}>
            received
            <UnderlineDecoration className={HIGHLIGHT.underline} />
          </span>
        </h1>

        <p className="text-base text-muted-foreground mb-6">
          Thank you,{" "}
          <span className="text-primary font-semibold">{attendeeName}</span>!
        </p>

        {usingFallback ? (
          <div className="bg-primary/10 border border-primary/30 rounded-lg p-4 mb-6 text-sm text-foreground">
            <p className="font-semibold mb-1">
              ✅ Your booking has been confirmed!
            </p>
            <p className="text-muted-foreground">
              We&apos;ve received your booking request. You&apos;ll receive a
              confirmation email shortly with all the details.
            </p>
          </div>
        ) : (
          <div className="bg-muted border border-primary/20 rounded-2xl p-6 mb-6 text-left">
            <h2 className="text-base font-semibold text-foreground mb-3">
              📅&nbsp;&nbsp;Your Booking Details
            </h2>

            <div className="space-y-3">
              {formattedDate && (
                <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-xs text-muted-foreground mb-1">
                    Booking Date
                  </p>
                  <p className="text-[15px] text-foreground font-semibold">
                    {formattedDate}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    We&apos;ll contact you to confirm the exact time
                  </p>
                </div>
              )}

              {location && (
                <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-xs text-muted-foreground mb-1">
                    Property Address
                  </p>
                  <p className="text-[15px] text-foreground font-semibold">
                    {location}
                  </p>
                </div>
              )}

              {email && (
                <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-xs text-muted-foreground mb-1">
                    Confirmation Email Sent To
                  </p>
                  <p className="text-[15px] text-foreground font-semibold">
                    {email}
                  </p>
                </div>
              )}

              {estimatedTotal > 0 && (
                <div className="p-3 bg-primary/5 rounded-xl border border-primary/10">
                  <p className="text-xs text-muted-foreground mb-1">
                    Estimated Total (excl. GST)
                  </p>
                  <p className="text-[15px] text-foreground font-semibold">
                    ${estimatedTotal.toFixed(2)}
                  </p>
                  {billableHours > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Estimated duration with 2 cleaners:{" "}
                      <span className="font-semibold text-foreground">
                        {formatEstimatedTime(billableHours)}
                      </span>
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    Price and duration are estimates and may vary based on
                    actual conditions
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* What Happens Next */}
        <div className="bg-muted border border-border rounded-2xl p-6 mb-6 text-left">
          <h2 className="text-base font-semibold text-foreground mb-3">
            What Happens Next:
          </h2>
          <ul className="space-y-2 text-[15px] text-muted-foreground">
            <li className="flex items-start">
              <span className="text-primary mr-2 mt-0.5">•</span>
              <span>
                <strong className="text-foreground">
                  We&apos;ll review your request
                </strong>{" "}
                within 24 hours
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-primary mr-2 mt-0.5">•</span>
              <span>
                <strong className="text-foreground">
                  We&apos;ll contact you
                </strong>{" "}
                to confirm the exact time after your booking
              </span>
            </li>
            {frequency && (
              <li className="flex items-start">
                <span className="text-primary mr-2 mt-0.5">•</span>
                <span>
                  <strong className="text-foreground">
                    We&apos;ll talk through your schedule
                  </strong>{" "}
                  for regular visits ({frequency.toLowerCase()}) when we confirm
                </span>
              </li>
            )}
            <li className="flex items-start">
              <span className="text-primary mr-2 mt-0.5">•</span>
              <span>
                <strong className="text-foreground">
                  You&apos;ll receive a reminder email
                </strong>{" "}
                24 hours before your service
              </span>
            </li>
          </ul>
        </div>

        {/* CTAs */}
        <div className="space-y-4">
          {/* Primary CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" className="text-lg px-8" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8"
              asChild
            >
              <Link href="/faq">View FAQ</Link>
            </Button>
          </div>

          {/* Cancel Booking */}
          {cancelUrl && (
            <div className="flex flex-col sm:flex-row gap-2 justify-center items-center text-[15px]">
              <span className="text-muted-foreground">Need to cancel?</span>
              <Button
                size="sm"
                variant="ghost"
                className="text-error hover:bg-error hover:text-white px-3 transition-colors"
                asChild
              >
                <a href={cancelUrl}>Cancel Booking</a>
              </Button>
            </div>
          )}
        </div>

        {/* Footer Message */}
        <p className="mt-6 text-[15px] text-muted-foreground">
          We&apos;ll be in touch within 24 hours to confirm your time. See you
          soon! Natalia &amp; Olena
        </p>
      </div>
    </section>
  );
}

// Wrap in Suspense boundary for useSearchParams
export default function BookingConfirmedPage() {
  return (
    <Suspense
      fallback={
        <section className="relative bg-gradient-to-b from-background via-card to-background min-h-screen pt-28 pb-16">
          <div className="max-w-2xl mx-auto px-4 text-center">
            <div className="animate-pulse">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 mb-6"></div>
              <div className="h-10 bg-muted rounded mb-4 max-w-md mx-auto"></div>
              <div className="h-5 bg-muted rounded w-48 mx-auto"></div>
            </div>
          </div>
        </section>
      }
    >
      <BookingConfirmedContent />
    </Suspense>
  );
}
