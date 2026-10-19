import { ContactForm } from "@/components/sections/ContactForm";
import { MessengerCta } from "@/components/MessengerCta";
import { UnderlineDecoration } from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

export function ContactSection() {
  return (
    <section className={SECTION.padding} aria-labelledby="contact-heading">
      <div className={SECTION.container}>
        {/* Header */}
        <div className={SECTION.header}>
          <h2 id="contact-heading" className={TYPOGRAPHY.h2}>
            Not sure{" "}
            <span className={HIGHLIGHT.wrapper}>
              yet?
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={`${TYPOGRAPHY.subtitle} mb-4 sm:mb-6`}>
            No pressure. Ask about pricing, timing, or anything else.
          </p>
          <div className="flex justify-center">
            <MessengerCta />
          </div>
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto mb-6 sm:mb-12">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
