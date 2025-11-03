"use client";

import { CheckIcon, UnderlineDecoration } from "@/components/icons";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { TYPOGRAPHY, HIGHLIGHT } from "@/lib/styles";
import { trackBookingConversion, trackFacebookEvent } from "@/lib/analytics";

function BookingConfirmedContent() {
  const searchParams = useSearchParams();
  const hasTracked = useRef(false);
  
  // State to store booking data
  const [bookingData, setBookingData] = useState({
    attendeeName: "Valued Customer",
    email: null as string | null,
    location: null as string | null,
    startTime: null as string | null,
    endTime: null as string | null,
    uid: null as string | null,
    description: null as string | null,
    estimatedTotal: null as number | null,
  });

  // Load booking data from sessionStorage or URL params on mount
  useEffect(() => {
    let data = {
      attendeeName: "Valued Customer",
      email: null as string | null,
      location: null as string | null,
      startTime: null as string | null,
      endTime: null as string | null,
      uid: null as string | null,
      description: null as string | null,
      estimatedTotal: null as number | null,
    };

    // Try sessionStorage first (custom booking form)
    try {
      const storedData = sessionStorage.getItem('bookingConfirmation');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        console.log('[Booking] Loaded from sessionStorage:', parsed);
        
        data = {
          attendeeName: parsed.name || parsed.attendeeName || "Valued Customer",
          email: parsed.email || parsed.attendeeEmail,
          location: parsed.address || parsed.location,
          startTime: parsed.startTime || parsed.start,
          endTime: parsed.endTime || parsed.end,
          uid: parsed.uid,
          description: null,
          estimatedTotal: parsed.estimatedTotal,
        };
        
        // Clear after reading
        sessionStorage.removeItem('bookingConfirmation');
        setBookingData(data);
        return; // Don't fall back to URL params if we found sessionStorage data
      }
    } catch (e) {
      console.warn('[Booking] Could not read sessionStorage:', e);
    }

    // Fall back to URL parameters (Cal.com embedded form redirect)
    const urlName = searchParams.get("attendeeName");
    if (urlName) {
      data = {
        attendeeName: urlName,
        email: searchParams.get("email"),
        location: searchParams.get("location"),
        startTime: searchParams.get("startTime"),
        endTime: searchParams.get("endTime"),
        uid: searchParams.get("uid"),
        description: searchParams.get("description"),
        estimatedTotal: null,
      };
    }

    setBookingData(data);
  }, [searchParams]);

  // Destructure for easier access
  const { attendeeName, email, location, startTime, endTime, uid, description, estimatedTotal } = bookingData;
  
  // Format date and time
  const formatDateTime = (isoString: string | null) => {
    if (!isoString) return null;
    const date = new Date(isoString);
    return {
      date: date.toLocaleDateString("en-US", { 
        weekday: "long", 
        year: "numeric", 
        month: "long", 
        day: "numeric" 
      }),
      time: date.toLocaleTimeString("en-US", { 
        hour: "numeric", 
        minute: "2-digit",
        hour12: true 
      }),
    };
  };
  
  const bookingStart = formatDateTime(startTime);
  const bookingEnd = formatDateTime(endTime);
  
  // Cal.com cancel and reschedule URLs
  const cancelUrl = uid ? `https://cal.com/cancel/${uid}` : null;
  const rescheduleUrl = uid ? `https://cal.com/reschedule/${uid}` : null;

  // Track conversion once on page load
  useEffect(() => {
    // Prevent duplicate tracking (strict mode double-render in dev)
    if (hasTracked.current) return;
    hasTracked.current = true;

    // Extract service type from description or default to "Standard Cleaning"
    const serviceType = description || "Standard Cleaning";
    
    // Use actual estimated value from booking or fall back to minimum
    const estimatedValue = estimatedTotal || 200;

    // Get UTM source from sessionStorage if available
    let source = 'direct';
    try {
      const utmData = sessionStorage.getItem('utm_params');
      if (utmData) {
        const params = JSON.parse(utmData);
        source = params.utm_source || 'direct';
      }
    } catch (e) {
      console.warn('[Analytics] Could not read UTM params:', e);
    }

    // Track the conversion
    trackBookingConversion({
      value: estimatedValue,
      service: serviceType,
      source: source,
    });
  }, [description]); // Track when description changes

  // Track reschedule click
  const handleRescheduleClick = () => {
    trackFacebookEvent('ViewContent', {
      content_name: 'Reschedule Booking',
      content_category: 'Booking Management',
    });
    if (process.env.NODE_ENV === 'development') {
      console.log('[Booking] Reschedule clicked');
    }
  };

  // Track cancel click
  const handleCancelClick = () => {
    trackFacebookEvent('ViewContent', {
      content_name: 'Cancel Booking',
      content_category: 'Booking Management',
    });
    if (process.env.NODE_ENV === 'development') {
      console.log('[Booking] Cancel clicked');
    }
  };

  return (
    <section className="relative bg-gradient-to-b from-dark-bg via-dark-surface to-dark-bg py-8 sm:py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Success Icon */}
        <div className="mb-6 flex justify-center">
          <div className="w-16 h-16 rounded-full bg-neon-mint-400/10 border-2 border-neon-mint-400 flex items-center justify-center">
            <CheckIcon className="w-8 h-8 text-neon-mint-400" />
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

        <p className="text-base text-light-muted mb-6">
          Thank you,{" "}
          <span className="text-neon-mint-400 font-semibold">
            {attendeeName}
          </span>
          !
        </p>

        {/* Booking Details */}
        <div className="bg-dark-elevated border border-neon-mint-400/20 rounded-2xl p-6 mb-6 text-left">
          <h2 className="text-base font-semibold text-light-text mb-3">
            📅&nbsp;&nbsp;Your Booking Details
          </h2>

          <div className="space-y-3">
            {bookingStart && (
              <div className="p-3 bg-neon-mint-400/5 rounded-xl border border-neon-mint-400/10">
                <p className="text-xs text-light-muted mb-1">Date & Time</p>
                <p className="text-[15px] text-light-text font-semibold">
                  {bookingStart.date}
                </p>
                <p className="text-[15px] text-light-text">
                  {bookingStart.time} - {bookingEnd?.time}
                </p>
              </div>
            )}

            {location && (
              <div className="p-3 bg-neon-mint-400/5 rounded-xl border border-neon-mint-400/10">
                <p className="text-xs text-light-muted mb-1">Location</p>
                <p className="text-[15px] text-light-text font-semibold">{location}</p>
              </div>
            )}

            {email && (
              <div className="p-3 bg-neon-mint-400/5 rounded-xl border border-neon-mint-400/10">
                <p className="text-xs text-light-muted mb-1">
                  Confirmation Email Sent To
                </p>
                <p className="text-[15px] text-light-text font-semibold">{email}</p>
              </div>
            )}

            {description && description !== "Test on prod" && (
              <div className="p-3 bg-neon-mint-400/5 rounded-xl border border-neon-mint-400/10">
                <p className="text-xs text-light-muted mb-1">Notes</p>
                <p className="text-[15px] text-light-text">{description}</p>
              </div>
            )}

            {estimatedTotal && (
              <div className="p-3 bg-neon-mint-400/5 rounded-xl border border-neon-mint-400/10">
                <p className="text-xs text-light-muted mb-1">Estimated Total (excl. GST)</p>
                <p className="text-[15px] text-light-text font-semibold">${estimatedTotal.toFixed(2)}</p>
                <p className="text-xs text-light-muted mt-1">Final price may be adjusted on-site</p>
              </div>
            )}
          </div>
        </div>

        {/* What Happens Next */}
        <div className="bg-dark-elevated border border-dark-border rounded-2xl p-6 mb-6 text-left">
          <h2 className="text-base font-semibold text-light-text mb-3">
            What Happens Next:
          </h2>
          <ul className="space-y-2 text-[15px] text-light-muted">
            <li className="flex items-start">
              <span className="text-neon-mint-400 mr-2 mt-0.5">•</span>
              <span>
                <strong className="text-light-text">
                  We&apos;ll review your request
                </strong>{" "}
                within 24 hours
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-neon-mint-400 mr-2 mt-0.5">•</span>
              <span>
                <strong className="text-light-text">We&apos;ll call you</strong>{" "}
                to confirm the appointment and discuss your cleaning needs
              </span>
            </li>
            <li className="flex items-start">
              <span className="text-neon-mint-400 mr-2 mt-0.5">•</span>
              <span>
                <strong className="text-light-text">
                  We&apos;ll provide an accurate quote
                </strong>{" "}
                based on your property details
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
            <Button size="lg" variant="outline" className="text-lg px-8" asChild>
              <Link href="/faq">View FAQ</Link>
            </Button>
          </div>

          {/* Manage Booking - Compact */}
          {(cancelUrl || rescheduleUrl) && (
            <div className="flex flex-col sm:flex-row gap-2 justify-center items-center text-[15px]">
              <span className="text-light-muted">Need to make changes?</span>
              <div className="flex gap-2">
                {rescheduleUrl && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-fresh-yellow hover:bg-fresh-yellow hover:text-dark-bg px-3 transition-colors"
                    asChild
                  >
                    <a
                      href={rescheduleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleRescheduleClick}
                    >
                      Reschedule
                    </a>
                  </Button>
                )}
                {cancelUrl && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-error hover:bg-error hover:text-white px-3 transition-colors"
                    asChild
                  >
                    <a 
                      href={cancelUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={handleCancelClick}
                    >
                      Cancel
                    </a>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Message */}
        <p className="mt-6 text-[15px] text-light-muted">
          We look forward to making your space sparkle! ✨
        </p>
      </div>
    </section>
  );
}

// Wrap in Suspense boundary for useSearchParams
export default function BookingConfirmedPage() {
  return (
    <Suspense fallback={
      <section className="relative bg-gradient-to-b from-dark-bg via-dark-surface to-dark-bg py-8 sm:py-12">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <div className="animate-pulse">
            <div className="w-16 h-16 mx-auto rounded-full bg-neon-mint-400/10 mb-6"></div>
            <div className="h-10 bg-dark-elevated rounded mb-4 max-w-md mx-auto"></div>
            <div className="h-5 bg-dark-elevated rounded w-48 mx-auto"></div>
          </div>
        </div>
      </section>
    }>
      <BookingConfirmedContent />
    </Suspense>
  );
}

