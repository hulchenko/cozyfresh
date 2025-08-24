import { ContactForm } from "@/components/contact-form";

export function ContactSection() {
  return (
    <section className="section">
      <div className="mx-auto w-full max-w-md px-4 sm:px-6 flex flex-col items-center justify-center">
        <h1 className="font-heading text-2xl sm:text-4xl font-normal leading-tight tracking-tight text-center mb-2">Contact form</h1>
        <p className="text-gray-600 mb-6 text-center text-sm max-w-md">
          Use this form to book a service, ask a question, or send us feedback. We’re happy to help!
        </p>
        <div className="w-full">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
