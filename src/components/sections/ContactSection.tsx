import { ContactForm } from "@/components/sections/ContactForm";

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
            Get Your <span className="text-neon-mint-400">Free Quote</span>
          </h2>
          <p className="text-light-muted text-lg max-w-2xl mx-auto">
            Fill out the form below and we&apos;ll get back to you within 24
            hours with a personalized quote.
          </p>
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto mb-12">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
