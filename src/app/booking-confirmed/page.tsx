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
    <section className="relative min-h-screen bg-gradient-to-b from-background via-card to-background pb-16 pt-28">
      <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
        {/* Success Icon */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-primary bg-primary/10">
            <CheckIcon className="h-8 w-8 text-primary" />
          </div>
        </div>

        {/* Heading */}
        <h1 className={TYPOGRAPHY.h2}>
          Booking Request{" "}
          <span className={HIGHLIGHT.wrapper}>
            Received!
            <UnderlineDecoration className={HIGHLIGHT.underline} />
          </span>
        </h1>

        <p className="mb-6 text-base text-muted-foreground">
          Thank you,{" "}
          <span className="font-semibold text-primary">{attendeeName}</span>!
        </p>

        {usingFallback ? (
          <div className="mb-6 rounded-lg border border-primary/30 bg-primary/10 p-4 text-sm text-foreground">
            <p className="mb-1 font-semibold">
              ✅ Your booking has been confirmed!
            </p>
            <p className="text-muted-foreground">
              We&apos;ve received your booking request. You&apos;ll receive a
              confirmation email shortly with all the details.
            </p>
          </div>
        ) : (
          <div className="mb-6 rounded-2xl border border-primary/20 bg-popover p-6 text-left">
            <h2 className="mb-3 text-base font-semibold text-foreground">
              📅&nbsp;&nbsp;Your Booking Details
            </h2>

            <div className="space-y-3">
              {formattedDate && (
                <div className="rounded-xl border border-primary/10 bg-primary/5 p-3">
                  <p className="mb-1 text-xs text-muted-foreground">
                    Booking Date
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {formattedDate}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    We&apos;ll contact you to confirm the exact time
                  </p>
                </div>
              )}

              {location && (
                <div className="rounded-xl border border-primary/10 bg-primary/5 p-3">
                  <p className="mb-1 text-xs text-muted-foreground">
                    Property Address
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {location}
                  </p>
                </div>
              )}

              {email && (
                <div className="rounded-xl border border-primary/10 bg-primary/5 p-3">
                  <p className="mb-1 text-xs text-muted-foreground">
                    Confirmation Email Sent To
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    {email}
                  </p>
                </div>
              )}

              {estimatedTotal > 0 && (
                <div className="rounded-xl border border-primary/10 bg-primary/5 p-3">
                  <p className="mb-1 text-xs text-muted-foreground">
                    Estimated Total (excl. GST)
                  </p>
                  <p className="text-base font-semibold text-foreground">
                    ${estimatedTotal.toFixed(2)}
                  </p>
                  {billableHours > 0 && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Estimated duration with 2 cleaners:{" "}
                      <span className="font-semibold text-foreground">
                        {formatEstimatedTime(billableHours)}
                      </span>
                    </p>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    Price and duration are estimates and may vary based on
                    actual conditions
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* What Happens Next */}
        <div className="mb-6 rounded-2xl border border-border bg-popover p-6 text-left">
          <h2 className="mb-3 text-base font-semibold text-foreground">
            What Happens Next:
          </h2>
          <ul className="space-y-2 text-base text-muted-foreground">
            <li className="flex items-start">
              <span className="mr-2 mt-0.5 text-primary">•</span>
              <span>
                <strong className="text-foreground">
                  We&apos;ll review your request
                </strong>{" "}
                within 24 hours
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 mt-0.5 text-primary">•</span>
              <span>
                <strong className="text-foreground">
                  We&apos;ll contact you
                </strong>{" "}
                to confirm the exact time after your booking
              </span>
            </li>
            <li className="flex items-start">
              <span className="mr-2 mt-0.5 text-primary">•</span>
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
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" className="px-8 text-lg" asChild>
              <Link href="/">Back to Home</Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="px-8 text-lg"
              asChild
            >
              <Link href="/faq">View FAQ</Link>
            </Button>
          </div>

          {/* Cancel Booking */}
          {cancelUrl && (
            <div className="flex flex-col items-center justify-center gap-2 text-base sm:flex-row">
              <span className="text-muted-foreground">Need to cancel?</span>
              <Button
                size="sm"
                variant="ghost"
                className="px-3 text-error transition-colors hover:bg-error hover:text-white"
                asChild
              >
                <a href={cancelUrl}>Cancel Booking</a>
              </Button>
            </div>
          )}
        </div>

        {/* Footer Message */}
        <p className="mt-6 text-base text-muted-foreground">
          We look forward to making your space sparkle! ✨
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
        <section className="relative min-h-screen bg-gradient-to-b from-background via-card to-background pb-16 pt-28">
          <div className="mx-auto max-w-2xl px-4 text-center">
            <div className="animate-pulse">
              <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-primary/10"></div>
              <div className="mx-auto mb-4 h-10 max-w-md rounded bg-popover"></div>
              <div className="mx-auto h-5 w-48 rounded bg-popover"></div>
            </div>
          </div>
        </section>
      }
    >
      <BookingConfirmedContent />
    </Suspense>
  );
}
