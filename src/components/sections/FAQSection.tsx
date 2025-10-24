import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Link from "next/link";
import { COMPANY_EMAIL, COMPANY_PHONE_DISPLAY } from "@/lib/constants";
import { UnderlineDecoration } from "@/components/icons";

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
      a: "Our standard rate is $45 per hour per cleaner, with a 2-cleaner minimum (total $90/hour). We require a 2-hour minimum for all services, making the minimum charge $180. Final cost depends on the size of your space, number of bedrooms and bathrooms, type of service (Move In/Out, Deep Cleaning, Post-Renovation, etc.), and location within our service area. Most residential cleanings take 2-4 hours, with typical costs ranging from $180-$360.",
    },
    {
      q: "How is time calculated and billed?",
      a: "We have a 2-hour minimum for all services. After the minimum, additional time is billed in 15-minute increments.\n\nExample: If your cleaning takes 3 hours and 25 minutes, you'll be billed for 3.5 hours (3 hours + 30 minutes rounded up).",
    },
    {
      q: "Do you charge travel fees?",
      a: "Travel fees depend on your location:\n\n• Within Calgary city limits: No travel fee\n\n• Airdrie, Cochrane, Okotoks, or Chestermere: $50 flat rate\n\n• Beyond 100km from Calgary: $630 flat rate (includes 5 hours of work + 1 hour of travel time)",
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept e-transfer (Interac), credit card, and cash. Payment is collected in-person after the service is completed.",
    },
    {
      q: "Do you offer any discounts?",
      a: "Yes! We offer:\n\n• 5% discount for seniors and referrals\n\n• 10% discount for loyal customers (returning clients)\n\nThese discounts cannot be combined. We'll automatically apply the best discount available for you.",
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
      a: "We provide a comprehensive range of cleaning services including deep cleaning, move-in/move-out cleaning, Airbnb turnovers, commercial cleaning, post-construction cleanup, and regular maintenance.\n\nFor detailed descriptions of each service, please visit our Services page.",
      link: "/services",
    },
    {
      q: "How many jobs do you do per day?",
      a: "We handle a maximum of 4 jobs per day (up to 12 hours total) to ensure quality service. Our single team of 2 professional cleaners focuses on one job at a time.",
    },
    {
      q: "Why do you require a 2-cleaner minimum?",
      a: "Our 2-cleaner team approach offers several benefits:\n\n• Faster service - Two people complete jobs more efficiently\n\n• Better quality - One cleans while the other inspects\n\n• Safety - Team members support each other\n\n• Consistency - Same quality every visit\n\nMost customers find the 2-cleaner team completes jobs faster than a single cleaner would, providing better value overall.",
    },
  ],
  booking: [
    {
      q: "How do I book a cleaning?",
      a: `You can book in three ways:\n\n1. Online - Fill out our contact form\n\n2. Phone - Call us at ${COMPANY_PHONE_DISPLAY}\n\n3. Email - Send us a message at ${COMPANY_EMAIL}\n\nWe'll provide a free quote within 24 hours and schedule your appointment.`,
      link: "/contact",
      email: COMPANY_EMAIL,
    },
    {
      q: "What if I need to cancel or reschedule?",
      a: "We understand plans change! Please contact us as soon as possible if you need to cancel or reschedule. We appreciate at least 24 hours notice when possible.",
    },
    {
      q: "Do I need to be home during the cleaning?",
      a: "No, you don't need to be home. Many of our clients provide access and go about their day.\n\nWe just need:\n\n• Access to your home (key, code, or you let us in)\n\n• Clear instructions on any specific areas of focus\n\n• A way to reach you if questions arise",
    },
    {
      q: "Do I need to provide cleaning supplies?",
      a: "No, we bring all necessary cleaning supplies and equipment. Our team arrives fully prepared with professional-grade products. If you have specific products you'd like us to use (eco-friendly, fragrance-free, etc.), just let us know and we'll accommodate your preferences.",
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
    {
      q: 'How do I become a "loyal customer" for the 10% discount?',
      a: "You automatically become a loyal customer after your first cleaning with us! The 10% discount applies to all subsequent bookings. It's our way of saying thank you for trusting us with your home.",
    },
  ],
};

export function FAQSection() {
  return (
    <section className="pt-40 pb-16" aria-labelledby="faq-heading">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-16">
            <h1
              id="faq-heading"
              className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4"
            >
              Frequently Asked{" "}
              <span className="text-neon-mint-400 relative inline-block">
                Questions
                <UnderlineDecoration className="text-neon-mint-400/40 -bottom-3" />
              </span>
            </h1>
            <p className="text-light-muted text-lg max-w-2xl mx-auto">
              Everything you need to know about our cleaning services in Calgary
            </p>
          </div>

          {/* Pricing & Billing */}
          <div className="mb-12">
            <h2 className="text-2xl font-semibold text-light-text mb-6">
              💰 Pricing & <span className="text-neon-mint-400">Billing</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.pricing.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`pricing-${index}`}
                  className="border border-neon-mint-400/20 rounded-2xl px-6 bg-gradient-to-br from-dark-elevated to-dark-surface overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-light-text hover:text-neon-mint-400 transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-light-muted leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* Services & Scheduling */}
          <div className="mb-12">
            <h2 className="text-2xl font-semibold text-light-text mb-6">
              📅 Services &{" "}
              <span className="text-fresh-yellow">Scheduling</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.services.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`services-${index}`}
                  className="border border-neon-mint-400/20 rounded-2xl px-6 bg-gradient-to-br from-dark-elevated to-dark-surface overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-light-text hover:text-neon-mint-400 transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-light-muted leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                    {faq.link && (
                      <>
                        &nbsp;
                        <Link
                          href={faq.link}
                          className="inline-block mt-4 text-neon-mint-400 hover:text-neon-mint-500 underline"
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
            <h2 className="text-2xl font-semibold text-light-text mb-6">
              📋 Booking & <span className="text-neon-mint-400">Policies</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.booking.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`booking-${index}`}
                  className="border border-neon-mint-400/20 rounded-2xl px-6 bg-gradient-to-br from-dark-elevated to-dark-surface overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-light-text hover:text-neon-mint-400 transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-light-muted leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                    {faq.link && (
                      <>
                        &nbsp;
                        <Link
                          href={faq.link}
                          className="inline-block mt-4 text-neon-mint-400 hover:text-neon-mint-500 underline"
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
            <h2 className="text-2xl font-semibold text-light-text mb-6">
              ✨ Quality & <span className="text-fresh-yellow">Trust</span>
            </h2>
            <Accordion type="single" collapsible className="space-y-4">
              {faqData.quality.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`quality-${index}`}
                  className="border border-neon-mint-400/20 rounded-2xl px-6 bg-gradient-to-br from-dark-elevated to-dark-surface overflow-hidden"
                >
                  <AccordionTrigger className="hover:no-underline text-left text-light-text hover:text-neon-mint-400 transition-colors py-6">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-light-muted leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* CTA */}
          <div className="mt-16 text-center p-8 bg-gradient-to-br from-neon-mint-400/5 to-neon-mint-400Light/5 border border-neon-mint-400/20 rounded-2xl">
            <h3 className="text-2xl font-semibold text-light-text mb-4">
              Still have questions?
            </h3>
            <p className="text-light-muted mb-6">
              We&apos;re here to help! Contact us and we&apos;ll get back to you within 24
              hours.
            </p>
            <Link
              href="/contact"
              className="inline-block px-8 py-3 bg-neon-mint-400 text-dark-bg font-medium rounded-full hover:bg-neon-mint-500 transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
    </section>
  );
}

// Export FAQ data and schema generator for use in page metadata
export { faqData };

export function generateFAQSchema() {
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

