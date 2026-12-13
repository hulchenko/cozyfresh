import { ContactForm } from "@/components/sections/ContactForm";
import { QuickContact } from "@/components/QuickContact";
import { UnderlineDecoration } from "@/components/icons";
import { Text } from "@/components/ui/text";
import { HIGHLIGHT } from "@/lib/styles";
import { Container } from "@/components/ui/container";
import { Section, SectionSubtitle } from "@/components/ui/section";

export function ContactSection() {
  return (
    <Section id="contact" anchor aria-labelledby="contact-heading">
      <Container>
        {/* Header */}
        <div className="text-center mb-4 sm:mb-6">
          <Text role="heading" id="contact-heading">
            Not sure{" "}
            <span className={HIGHLIGHT.wrapper}>
              yet?
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </Text>
          <SectionSubtitle className="mb-4 sm:mb-6">
            No pressure. Ask about pricing, timing, or anything else.
          </SectionSubtitle>
          <QuickContact />
        </div>

        {/* Contact Form */}
        <div className="max-w-2xl mx-auto mb-6 sm:mb-12">
          <ContactForm />
        </div>
      </Container>
    </Section>
  );
}
