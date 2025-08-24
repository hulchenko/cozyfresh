import { ContactForm } from "@/components/contact-form";

export function ContactSection() {
  return (
    <section className="section">
      <div className="container mx-auto grid gap-8 md:grid-cols-2 items-center">
        <div className="flex flex-col h-full">
          <h1 className="font-heading text-2xl sm:text-4xl font-normal leading-tight tracking-tight mb-8">
            Get&nbsp;<span className="text-brand-pink">in</span>&nbsp;touch
          </h1>
          <img src="/images/img-10.jpeg" alt="Contact Crystal Clean" className="w-full max-w-xs rounded-xl shadow-soft mb-6 md:mb-0" />
          <div className="mt-auto">
            <p className="text-gray-700 mb-6">We’re here to help! Reach out for a quote, questions, or a quick chat. We respond promptly.</p>
            <div className="flex flex-col gap-3">
              <a className="btn btn-primary w-full flex items-center gap-2 justify-center text-base" href="tel:+18255611781">
                <span className="text-xl">📞</span> Call <span className="font-semibold">825-561-1781</span>
              </a>
              <a
                className="btn w-full flex items-center gap-2 justify-center text-base bg-white text-brand-dark border border-brand-pink/30 hover:bg-brand-pinkLighter focus-visible:ring-2 focus-visible:ring-brand-pink transition-none shadow-none"
                href="mailto:madebycrystalclean@gmail.com"
              >
                <span className="text-xl">✉️</span> <span className="font-semibold">madebycrystalclean@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-soft">
          <h2 className="font-semibold mb-2">Contact form</h2>
          <p className="text-gray-600 mb-6 text-sm">Use this form to book a service, ask a question, or send us feedback. We’re happy to help!</p>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
