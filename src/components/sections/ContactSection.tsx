import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ContactForm } from "@/components/sections/ContactForm";
import { UnderlineDecoration } from "@/components/icons";

export function ContactSection() {
  return (
    <section className="pt-24 pb-16" aria-labelledby="contact-heading">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2
            id="contact-heading"
            className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4"
          >
            Have <span className="text-neon-mint-400 relative inline-block">
              Questions?
              <UnderlineDecoration className="text-neon-mint-400/40 -bottom-3" />
            </span>
          </h2>
          <p className="text-light-muted text-lg max-w-2xl mx-auto mb-6">
            Need help or have questions before booking? We&apos;re here to help!
          </p>

          {/* Book Now CTA */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center mb-8">
            <p className="text-light-text">
              Ready to book your cleaning?
            </p>
            <Button size="lg" asChild>
              <Link href="/book">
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
