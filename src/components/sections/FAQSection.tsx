import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { COMPANY_EMAIL, COMPANY_PHONE_DISPLAY } from "@/lib/constants";
import { PRICING_DISPLAY } from "@/lib/pricing-config";
import { UnderlineDecoration } from "@/components/icons";
import { Text } from "@/components/ui/text";
import { SECTION, HIGHLIGHT } from "@/lib/styles";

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
      a: `Our standard rate is ${PRICING_DISPLAY.perCleaner} per hour per cleaner, with a 2-cleaner minimum, for a total of ${PRICING_DISPLAY.totalHourly}/hour. All services have a ${PRICING_DISPLAY.minimumHours}-hour minimum, so the minimum charge is ${PRICING_DISPLAY.minimumCharge}. Final cost depends on the size of your space, the number of bedrooms and bathrooms, the main floor areas you choose, the type of service (Regular or Deep clean), and your location within our service area. The booking form shows your price as you choose.`,
    },
    {
      q: "How is time calculated and billed?",
      a: `All services have a ${PRICING_DISPLAY.minimumHours}-hour minimum. After the minimum, we bill additional time in 15-minute increments.\n\nExample: a cleaning that takes 3 hours and 25 minutes is billed as 3.5 hours, rounded up to the next 15 minutes.`,
    },
    {
      q: "Do you charge travel fees?",
      a: `Travel fees depend on your location:\n\n• Within Calgary city limits: no travel fee\n\n• Airdrie, Chestermere, Cochrane, Okotoks or Strathmore: ${PRICING_DISPLAY.travelFee} flat rate`,
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept e-transfer (Interac), credit card, and cash. We collect payment in person after the service is complete.",
    },
    {
      q: "Is there a deposit required?",
      a: "No, we do not require deposits. We collect payment after the service is complete.",
    },
  ],
  services: [
    {
      q: "What are your hours of operation?",
      a: "We accept bookings Monday through Saturday, 9:00 AM to 5:00 PM. We are closed on Sundays.",
    },
    {
      q: "How far in advance should I book?",
      a: "We recommend booking 3 to 7 days in advance for the best availability. We offer same-day service when our schedule allows. Contact us to check availability.",
    },
    {
      q: "What services do you offer?",
      a: "We offer two types of cleaning. Regular cleaning covers weekly, bi-weekly and monthly visits, maintenance, and Airbnb turnovers. Deep cleaning covers first-time cleans, homes not cleaned in a while, move-in and move-out cleans, seasonal resets, and big events.\n\nFor offices and post-construction cleanups, ask us for a quote. See the Services section on our home page for a description of each service.",
      link: { href: "/#services", label: "View our services" },
    },
    {
      q: "Why do you require a 2-cleaner minimum?",
      a: "Two cleaners work together for these reasons:\n\n• Faster service. Two people finish a job sooner.\n\n• Better quality. One cleans while the other inspects.\n\n• Safety. Team members support each other.\n\n• Consistency. The quality is the same every visit.",
    },
  ],
  booking: [
    {
      q: "How do I book a cleaning?",
      a: `You can book in three ways:\n\n1. Online. Fill out our contact form.\n\n2. Phone. Text us at ${COMPANY_PHONE_DISPLAY}\n\n3. Email. Send us a message at ${COMPANY_EMAIL}.\n\nWe will give you a free quote within 24 hours and schedule your appointment.`,
      link: { href: "/#contact", label: "Contact us" },
    },
    {
      q: "What if I need to cancel or reschedule?",
      a: `You can reschedule to another day with advance notice. Our policy:\n\n• Rescheduling is free with 24 hours notice or more.\n\n• Cancelling with less than 24 hours notice costs the ${PRICING_DISPLAY.minimumHours}-hour minimum charge, ${PRICING_DISPLAY.minimumCharge}.\n\n• Same-day cancellations and denied property access cost the full ${PRICING_DISPLAY.minimumHours}-hour minimum, because our team has already set aside the time and traveled to your location.\n\nWe value your time and ask you to value ours.`,
    },
    {
      q: "Can you refuse to clean my home?",
      a: "Rarely, yes. Our team may refuse or stop a service on arrival if the home has unsafe or unsanitary conditions. Examples include dead animals or pests, human or animal waste, biohazards, and mold. This protects our staff and our equipment, which we use in other customers' homes.\n\nWe will tell you the reason. If you think we made a mistake, please contact us.",
    },
    {
      q: "Do I need to be home during the cleaning?",
      a: "No, you don't need to be home. Many of our clients provide access and go about their day.\n\nWe just need:\n\n• Access to your home (key, code, or you let us in)\n\n• Clear instructions on any specific areas of focus\n\n• A way to reach you if questions arise",
    },
    {
      q: "Do I need to provide cleaning supplies?",
      a: "No, we bring all necessary cleaning supplies and equipment. We use professional-grade products. Ask us if you prefer eco-conscious or allergy-sensitive products.",
    },
  ],
  quality: [
    {
      q: "Are you insured?",
      a: "Yes, we are insured.",
    },
    {
      q: "What if I'm not satisfied with the cleaning?",
      a: "If you are not happy with the cleaning:\n\n1. Contact us within 24 hours\n\n2. We'll return to address any concerns at no additional charge\n\n3. We'll work with you until you're satisfied",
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
        Pricing and <span className="text-primary">billing</span>
      </>
    ),
    items: faqData.pricing,
  },
  {
    id: "services",
    title: (
      <>
        Services and <span className="text-primary">scheduling</span>
      </>
    ),
    items: faqData.services,
  },
  {
    id: "booking",
    title: (
      <>
        Booking and <span className="text-primary">policies</span>
      </>
    ),
    items: faqData.booking,
  },
  {
    id: "quality",
    title: (
      <>
        Quality and <span className="text-primary">trust</span>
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
          <Text role="heading" as="h1" id="faq-heading">
            Frequently asked{" "}
            <span className={HIGHLIGHT.wrapper}>
              questions
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </Text>
          <Text role="body" className={SECTION.subtitle}>
            Answers to common questions about our cleaning services in Calgary
          </Text>
        </div>

        {faqGroups.map((group) => (
          <div key={group.id} className="mb-12">
            <Text role="subheading" as="h2" className="mb-6">
              {group.title}
            </Text>
            {/* Native disclosure widgets; a shared name keeps one open per group. */}
            <div className="space-y-4">
              {group.items.map((faq) => (
                <details
                  key={faq.q}
                  name={`faq-${group.id}`}
                  className="group border border-primary/20 rounded-2xl px-6 bg-linear-to-br from-muted to-card overflow-hidden"
                >
                  <Text
                    role="body"
                    as="summary"
                    className="flex cursor-pointer list-none items-center justify-between py-6 text-left font-medium text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden"
                  >
                    {faq.q}
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                  </Text>
                  <Text
                    role="small"
                    as="div"
                    className="pb-6 pt-2 whitespace-pre-line"
                  >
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
                  </Text>
                </details>
              ))}
            </div>
          </div>
        ))}

        {/* CTA */}
        <div className="mt-16 text-center p-8 bg-linear-to-br from-primary/5 to-primary/10 border border-primary/20 rounded-2xl">
          <Text role="subheading" className="mb-4">
            Still have questions?
          </Text>
          <p className="text-muted-foreground mb-6">
            Contact us and we will reply within 24 hours.
          </p>
          <Link
            href="/#contact"
            className="inline-block px-8 py-3 bg-primary text-primary-foreground font-medium rounded-full hover:bg-primary/90 transition-colors"
          >
            Contact us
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
