import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { COMPANY_EMAIL, COMPANY_PHONE_DISPLAY } from "@/lib/constants";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { UnderlineDecoration } from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

type FAQItem = {
  q: string;
  a: string;
  link?: { href: string; label: string };
};

type FAQGroup = {
  id: string;
  title: React.ReactNode;
  items: FAQItem[];
};

const faqData: Record<string, FAQItem[]> = {
  pricing: [
    {
      q: "How much do your cleaning services cost?",
      a: `Our standard rate is ${PRICING_DISPLAY.perCleaner} per hour per cleaner, with a 2-cleaner minimum (total ${PRICING_DISPLAY.totalHourly}/hour). We require a ${PRICING_DISPLAY.minimumHours}-hour minimum for all services, making the minimum charge ${PRICING_DISPLAY.minimumCharge}. Final cost depends on the size of your space, number of bedrooms and bathrooms, the main floor areas you choose, type of service (Regular or Deep clean), and location within our service area. Prices start at the ${PRICING_DISPLAY.minimumCharge} minimum, and the booking form shows your price as you choose.`,
    },
    {
      q: "How is time calculated and billed?",
      a: `We have a ${PRICING_DISPLAY.minimumHours}-hour minimum for all services. After the minimum, additional time is billed in 15-minute increments.\n\nExample: If your cleaning takes 3 hours and 25 minutes, you'll be billed for 3.5 hours (3 hours + 30 minutes rounded up).`,
    },
    {
      q: "Do you charge travel fees?",
      a: `Travel fees depend on your location:\n\n• Within Calgary city limits: No travel fee\n\n• Airdrie, Chestermere, Cochrane, Okotoks or Strathmore: ${PRICING_DISPLAY.travelFee} flat rate`,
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
      a: "We offer two types of cleaning. Regular cleaning covers weekly, bi-weekly and monthly visits, maintenance, and Airbnb turnovers. Deep cleaning covers first-time cleans, homes not cleaned in a while, move-in/out, seasonal resets, and big events.\n\nFor offices and post-construction cleanups, ask us for a quote. For detailed descriptions of each service, please see the Services section on our home page.",
      link: { href: "/#services", label: "View our services →" },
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
      link: { href: "/#contact", label: "Contact us →" },
    },
    {
      q: "What if I need to cancel or reschedule?",
      a: `Rescheduling to another day is always welcome if done with advance notice. However, we respectfully ask for the same consideration we show you:\n\n• Free rescheduling with 24+ hours notice\n\n• Cancellations with less than 24 hours notice incur the ${PRICING_DISPLAY.minimumHours}-hour minimum charge (${PRICING_DISPLAY.minimumCharge})\n\n• Same-day cancellations or denied property access will be charged the full ${PRICING_DISPLAY.minimumHours}-hour minimum, as our team has already allocated time and traveled to your location\n\nWe value your time and ask for mutual respect of ours.`,
    },
    {
      q: "Can you refuse to clean my home?",
      a: "Rarely, yes. Our team may refuse or stop a service on arrival if the home has unsafe or unsanitary conditions. These include, but are not limited to: dead animals or pests, human or animal waste, biohazards, and mold. This protects our staff and our equipment, which we use in other customers' homes.\n\nWe will tell you the reason. If you think we made a mistake, please contact us.",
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
      a: "Natalia and Olena, every time.",
    },
  ],
};

const faqGroups: FAQGroup[] = [
  {
    id: "pricing",
    title: (
      <>
        Pricing & <span className="text-primary">Billing</span>
      </>
    ),
    items: faqData.pricing,
  },
  {
    id: "services",
    title: (
      <>
        Services & <span className="text-primary">Scheduling</span>
      </>
    ),
    items: faqData.services,
  },
  {
    id: "booking",
    title: (
      <>
        Booking & <span className="text-primary">Policies</span>
      </>
    ),
    items: faqData.booking,
  },
  {
    id: "quality",
    title: (
      <>
        Quality & <span className="text-primary">Trust</span>
      </>
    ),
    items: faqData.quality,
  },
];

export function FAQSection() {
  return (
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
            Everything you need to know about our cleaning services in Calgary
          </p>
        </div>

        {faqGroups.map((group) => (
          <div key={group.id} className="mb-12">
            <h2 className="text-xl font-semibold text-foreground mb-6">
              {group.title}
            </h2>
            {/* Native disclosure widgets; a shared name keeps one open per group. */}
            <div className="space-y-4">
              {group.items.map((faq) => (
                <details
                  key={faq.q}
                  name={`faq-${group.id}`}
                  className="group border border-primary/20 rounded-2xl px-6 bg-gradient-to-br from-muted to-card overflow-hidden"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between py-6 text-left text-base font-medium text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="text-[15px] text-muted-foreground leading-relaxed pb-6 pt-2 whitespace-pre-line">
                    {faq.a}
                    {faq.link && (
                      <>
                        &nbsp;
                        <Link
                          href={faq.link.href}
                          className="inline-block mt-4 text-primary hover:text-primary/80 underline"
                        >
                          {faq.link.label}
                        </Link>
                      </>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        ))}

        {/* CTA */}
        <div className="mt-16 text-center p-8 bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl">
          <h3 className="text-2xl font-semibold text-foreground mb-4">
            Still have questions?
          </h3>
          <p className="text-muted-foreground mb-6">
            We&apos;re here to help! Contact us and we&apos;ll get back to you
            within 24 hours.
          </p>
          <Link
            href="/#contact"
            className="inline-block px-8 py-3 bg-primary text-primary-foreground font-medium rounded-full hover:bg-primary/90 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}

export function generateFAQSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqGroups
      .flatMap((group) => group.items)
      .map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
  };
}
