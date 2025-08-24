import { ContactForm } from "@/components/contact-form";

export function ContactSection() {
  return (
    <section className="section">
      <div className="container grid gap-10 lg:grid-cols-2">
        <div>
          <h1 className="font-heading text-2xl sm:text-4xl font-normal leading-tight tracking-tight">
            Get <span className="text-brand-pink">in</span> touch
          </h1>
          <p className="mt-3 text-gray-700">Prefer a quick chat? Click to call or email and we’ll respond promptly.</p>
          <div className="mt-6 space-y-2">
            <a className="btn btn-ghost" href="tel:+18255611781">
              📞 Call 825-561-1781
            </a>
            <a className="btn btn-ghost" href="mailto:madebycrystalclean@gmail.com">
              ✉️ madebycrystalclean@gmail.com
            </a>
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-soft">
          <h2 className="font-semibold mb-8">Contact form</h2>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
