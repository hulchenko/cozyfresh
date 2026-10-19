import { ContactForm } from "@/components/sections/ContactForm";
import { QuickContact } from "@/components/QuickContact";

export function QuestionSection() {
  return (
    <section aria-labelledby="question-heading">
      <h2
        id="question-heading"
        className="mb-4 text-xl font-bold tracking-tight"
      >
        Not ready to book? Ask us anything
      </h2>
      <QuickContact className="mb-4 max-w-none" />
      <ContactForm submitClassName="h-14 text-lg font-bold sm:w-full" />
    </section>
  );
}
