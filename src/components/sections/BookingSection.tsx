"use client";

import { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";
import { Button } from "@/components/ui/button";
import { PhoneIcon, UnderlineDecoration } from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";
import { trackPhoneClick } from "@/lib/analytics";

export function BookingSection() {
  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ namespace: "cozyfresh-booking" });
      cal("ui", {
        theme: "dark",
        styles: {
          branding: {
            brandColor: "#A7F3D0", // neon-mint-400
          },
        },
        hideEventTypeDetails: false,
        layout: "month_view",
      });
    })();
  }, []);

  return (
    <section className={`relative bg-gradient-to-b from-dark-bg via-dark-surface to-dark-bg ${SECTION.padding}`}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className={SECTION.header}>
          <h1 className={TYPOGRAPHY.h2}>
            Book Your{" "}
            <span className={HIGHLIGHT.wrapper}>
              Cleaning
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h1>
          <p className={TYPOGRAPHY.subtitle}>
            Select your preferred date and time. We&apos;ll confirm within 24 hours.
          </p>
        </div>

        {/* Cal.com Embed */}
        <div className="bg-dark-elevated border border-dark-border rounded-2xl overflow-hidden shadow-2xl mb-8">
          <Cal
            namespace="cozyfresh-booking"
            calLink="cozyfresh/cleaning-service-booking"
            style={{
              width: "100%",
              height: "100%",
              overflow: "scroll",
            }}
            config={{
              layout: "month_view",
              theme: "dark",
            }}
          />
        </div>

        {/* Pricing & Help Section */}
        <div className="grid sm:grid-cols-2 gap-6">
          {/* Pricing */}
          <div className="p-6 bg-neon-mint-400/5 border border-neon-mint-400/20 rounded-xl">
            <h3 className={`${TYPOGRAPHY.h3} text-light-text mb-3`}>
              Pricing
            </h3>
            <ul className={`space-y-2 ${TYPOGRAPHY.bodySmall}`}>
              <li>• $50/hour per cleaner (2-cleaner minimum)</li>
              <li>• 2-hour minimum charge: $200</li>
              <li>• Additional time: 15-minute increments</li>
              <li>
                • Travel fees apply outside Calgary -{" "}
                <a
                  href="/faq"
                  className="text-neon-mint-400 hover:text-neon-mint-500 underline"
                >
                  see FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div className="p-6 bg-dark-elevated border border-dark-border rounded-xl">
            <h3 className={`${TYPOGRAPHY.h3} text-light-text mb-3`}>
              Need Help?
            </h3>
            <p className={`${TYPOGRAPHY.bodySmall} mb-4`}>
              Prefer to book by phone or have questions?
            </p>
            <Button
              variant="outline"
              size="lg"
              className="w-full text-lg px-8 py-6"
              asChild
            >
              <a href="tel:+18255611781" onClick={trackPhoneClick}>
                <PhoneIcon className="mr-2 w-5 h-5" />
                Call Now
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

