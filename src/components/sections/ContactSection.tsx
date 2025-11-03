import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ContactForm } from "@/components/sections/ContactForm";
import { UnderlineDecoration } from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

export function ContactSection() {
  return (
    <section className={SECTION.padding} aria-labelledby="contact-heading">
      <div className={SECTION.container}>
        {/* Header */}
        <div className={SECTION.header}>
          <h2
            id="contact-heading"
            className={TYPOGRAPHY.h2}
          >
            Have <span className={HIGHLIGHT.wrapper}>
              Questions?
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={`${TYPOGRAPHY.subtitle} mb-6`}>
            Need help or have questions before booking? We&apos;re here to help!
          </p>

          {/* Book Now CTA */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center mb-8">
            <p className="text-light-text">
              Ready to book your cleaning?
            </p>
            <Button size="lg" asChild>
              <Link href="/book-service">
                Book Now
              </Link>
            </Button>
          </div>
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto mb-12">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
