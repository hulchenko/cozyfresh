import { ContactForm } from "@/components/sections/ContactForm";

export function ContactSection() {
  return (
    <section className="py-12 bg-gradient-to-br from-gray-50 to-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4">
            Get Your <span className="text-brand-pink">Free Quote</span>
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Ready to experience the Crystal Clean difference? Fill out the form
            below and we&apos;ll get back to you within 24 hours with a
            personalized quote.
          </p>
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
