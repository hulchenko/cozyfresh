import { Text } from "@/components/ui/text";
import { ContactForm } from "@/components/sections/ContactForm";
import { QuickContact } from "@/components/QuickContact";

export function QuestionSection() {
  return (
    <section aria-labelledby="question-heading">
      <Text role="subheading" as="h2" id="question-heading" className="mb-4">
        Not ready to book? Ask us anything
      </Text>
      <QuickContact className="mb-4 max-w-none" />
      <ContactForm />
    </section>
  );
}
