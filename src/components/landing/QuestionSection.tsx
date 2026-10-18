import { ContactForm } from "@/components/sections/ContactForm";
import { MessengerCta } from "@/components/MessengerCta";
import { SmsCta } from "@/components/SmsCta";

const CHAT_CTA_CLASS = "h-12 flex-1 text-base sm:w-auto";

export function QuestionSection() {
  return (
    <section aria-labelledby="question-heading">
      <h2
        id="question-heading"
        className="mb-4 text-xl font-bold tracking-tight"
      >
        Not ready to book? Ask us anything
      </h2>
      <ContactForm />

      <div className="mt-6 border-t border-border pt-4 text-center text-[13px] text-muted-foreground">
        Or reach us right now
        <div className="mt-2 flex gap-2">
          <MessengerCta className={CHAT_CTA_CLASS} />
          <SmsCta className={CHAT_CTA_CLASS} />
        </div>
      </div>
    </section>
  );
}
