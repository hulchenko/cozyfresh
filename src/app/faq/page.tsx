import { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { COMPANY_EMAIL, COMPANY_PHONE_DISPLAY } from "@/lib/constants";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { UnderlineDecoration } from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

export const metadata: Metadata = {
  title: "FAQ - Frequently Asked Questions",
  description:
    "Get answers to common questions about COZYFRESH cleaning services in Calgary. Learn about pricing, scheduling, services, and policies.",
  alternates: { canonical: "/faq" },
};

type FAQItem = {
  q: string;
  a: string;
  link?: string;
  email?: string;
};

const faqData: Record<string, FAQItem[]> = {
  pricing: [
    {
      q: "How much do your cleaning services cost?",
      a: `Our standard rate is ${PRICING_DISPLAY.perCleaner} per hour per cleaner, with a 2-cleaner minimum (total ${PRICING_DISPLAY.totalHourly}/hour). We require a ${PRICING_DISPLAY.minimumHours}-hour minimum for all services, making the minimum charge ${PRICING_DISPLAY.minimumCharge}. Final cost depends on the size of your space, number of bedrooms and bathrooms, type of service (Move In/Out, Deep Cleaning, Post-Renovation, etc.), and location within our service area. Most residential cleanings take 2-4 hours, with typical costs ranging from ${PRICING_DISPLAY.typicalRangeLow}-${PRICING_DISPLAY.typicalRangeHigh}.`,
    },
    {
      q: "How is time calculated and billed?",
      a: `We have a ${PRICING_DISPLAY.minimumHours}-hour minimum for all services. After the minimum, additional time is billed in 15-minute increments.\n\nExample: If your cleaning takes 3 hours and 25 minutes, you'll be billed for 3.5 hours (3 hours + 30 minutes rounded up).`,
    },
    {
      q: "Do you charge travel fees?",
      a: `Travel fees depend on your location:\n\n• Within Calgary city limits: No travel fee\n\n• Within 50km radius (Airdrie, Cochrane, Okotoks, or Chestermere): ${PRICING_DISPLAY.travelFee} flat rate`,
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept e-transfer (Interac), credit card, and cash. Payment is collected in-person after the service is completed.",
    },
    {
      q: "Is there a deposit required?",
      a: "No, we do not require deposits. Payment is collected after service completion.",
    },
  ],
  services: [
    {
      q: "What are your hours of operation?",
      a: "We accept bookings Monday through Saturday, 9:00 AM to 5:00 PM. We are closed on Sundays.",
    },
    {
      q: "How far in advance should I book?",
      a: "We recommend booking at least 3-7 days in advance for best availability. However, we do offer same-day service when our schedule allows. Contact us to check availability!",
    },
    {
      q: "What services do you offer?",
      a: "We provide a comprehensive range of cleaning services including regular cleaning, deep cleaning, move-in/move-out cleaning, and Airbnb turnovers.\n\nFor detailed descriptions of each service, please visit our Services page.",
      link: "/services",
    },
    {
      q: "Why do you require a 2-cleaner minimum?",
      a: "Our 2-cleaner team approach offers several benefits:\n\n• Faster service - Two people complete jobs more efficiently\n\n• Better quality - One cleans while the other inspects\n\n• Safety - Team members support each other\n\n• Consistency - Same quality every visit\n\nMost customers find the 2-cleaner team completes jobs faster than a single cleaner would, providing better value overall.",
    },
  ],
  booking: [
    {
      q: "How do I book a cleaning?",
      a: `You can book in three ways:\n\n1. Online - Fill out our contact form\n\n2. Phone - Text us at ${COMPANY_PHONE_DISPLAY}\n\n3. Email - Send us a message at ${COMPANY_EMAIL}\n\nWe'll provide a free quote within 24 hours and schedule your appointment.`,
      link: "/contact",
      email: COMPANY_EMAIL,
    },
    {
      q: "What if I need to cancel or reschedule?",
      a: `Rescheduling to another day is always welcome if done with advance notice. However, we respectfully ask for the same consideration we show you:\n\n• Free rescheduling with 24+ hours notice\n\n• Cancellations with less than 24 hours notice incur the ${PRICING_DISPLAY.minimumHours}-hour minimum charge (${PRICING_DISPLAY.minimumCharge})\n\n• Same-day cancellations or denied property access will be charged the full ${PRICING_DISPLAY.minimumHours}-hour minimum, as our team has already allocated time and traveled to your location\n\nWe value your time and ask for mutual respect of ours.`,
    },
    {
      q: "Do I need to be home during the cleaning?",
      a: "No, you don't need to be home. Many of our clients provide access and go about their day.\n\nWe just need:\n\n• Access to your home (key, code, or you let us in)\n\n• Clear instructions on any specific areas of focus\n\n• A way to reach you if questions arise",
    },
    {
      q: "Do I need to provide cleaning supplies?",
      a: "No, we bring all necessary cleaning supplies and equipment. Our team arrives fully prepared with professional-grade products that are effective, reliable, and selected with care. We can accommodate eco-conscious or allergy-sensitive preferences upon request.",
    },
  ],
  quality: [
    {
      q: "Are you insured?",
      a: "Yes, we are fully insured for your peace of mind and protection.",
    },
    {
      q: "What if I'm not satisfied with the cleaning?",
      a: "Your satisfaction is our priority! If you're not completely happy with any aspect of our service:\n\n1. Contact us within 24 hours\n\n2. We'll return to address any concerns at no additional charge\n\n3. We'll work with you until you're satisfied\n\nWe stand behind our work and are committed to exceeding your expectations.",
    },
    {
      q: "Who will be cleaning my home?",
      a: "Your home will be cleaned by our professional 2-person team. We're a locally-owned Calgary business, and we treat every home with the same care and respect we'd give our own.",
    },
  ],
};

function generateFAQSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      ...faqData.pricing.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
      ...faqData.services.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
      ...faqData.booking.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
      ...faqData.quality.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.a,
        },
      })),
    ],
  };
}

export default function FAQPage() {
  return (
    <>
      {/*
        FAQ Schema (JSON-LD structured data):
        This helps Google display our FAQs as rich snippets in search results.
        When someone searches for questions about cleaning services, Google can show
        our Q&A directly in the search results as expandable boxes, which:
        - Increases visibility and click-through rates
        - Improves SEO ranking for question-based searches
        - Follows Google's official guidelines for FAQ pages
      */}
      <Script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(generateFAQSchema()),
        }}
      />
      <section className={SECTION.paddingFAQ} aria-labelledby="faq-heading">
        <div className={`${SECTION.container} max-w-4xl`}>
          {/* Header */}
          <div className={SECTION.header}>
            <h1 id="faq-heading" className={TYPOGRAPHY.h2}>
              Frequently Asked{" "}
              <span className={HIGHLIGHT.wrapper}>
                Questions
                <UnderlineDecoration className={HIGHLIGHT.underline} />
              </span>
            </h1>
            <p className={TYPOGRAPHY.subtitle}>
              Everything you need to know about our cleaning services in
              Calgary
            </p>
          </div>

          {/* Pricing & Billing */}
          <div className="mb-12">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              Pricing & <span className="text-primary">Billing</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.pricing.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`pricing-${index}`}
                  className="border border-primary/20 rounded-2xl px-6 bg-gradient-to-br from-popover to-card overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-foreground hover:text-primary transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Services & Scheduling */}
          <div className="mb-12">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              Services & <span className="text-accent">Scheduling</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.services.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`services-${index}`}
                  className="border border-primary/20 rounded-2xl px-6 bg-gradient-to-br from-popover to-card overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-foreground hover:text-primary transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                    {faq.link && (
                      <>
                        &nbsp;
                        <Link
                          href={faq.link}
                          className="inline-block mt-4 text-primary hover:text-primary underline"
                        >
                          View our services →
                        </Link>
                      </>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Booking & Policies */}
          <div className="mb-12">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              Booking & <span className="text-primary">Policies</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.booking.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`booking-${index}`}
                  className="border border-primary/20 rounded-2xl px-6 bg-gradient-to-br from-popover to-card overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-foreground hover:text-primary transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                    {faq.link && (
                      <>
                        &nbsp;
                        <Link
                          href={faq.link}
                          className="inline-block mt-4 text-primary hover:text-primary underline"
                        >
                          Visit contact page →
                        </Link>
                      </>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Quality & Trust */}
          <div className="mb-12">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              Quality & <span className="text-accent">Trust</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.quality.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`quality-${index}`}
                  className="border border-primary/20 rounded-2xl px-6 bg-gradient-to-br from-popover to-card overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-foreground hover:text-primary transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* CTA */}
          <div className="mt-16 text-center p-8 bg-gradient-to-br from-primary/5 to-primary-light/5 border border-primary/20 rounded-2xl">
            <h3 className="text-2xl font-semibold text-foreground mb-4">
              Still have questions?
            </h3>
            <p className="text-muted-foreground mb-6">
              We&apos;re here to help! Contact us and we&apos;ll get back to
              you within 24 hours.
            </p>
            <Link
              href="/contact"
              className="inline-block px-8 py-3 bg-primary text-primary-foreground font-medium rounded-full hover:bg-accent transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
