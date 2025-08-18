import { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Call, email, or send a quick message to Crystal Clean Calgary.",
};

export default function ContactPage() {
  return (
    <section className="section">
      <div className="container grid gap-10 lg:grid-cols-2">
        <div>
          <h1 className="font-heading text-4xl">Get in touch</h1>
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
          <h2 className="font-semibold mb-4">Contact form</h2>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
