import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { UnderlineDecoration } from "@/components/icons";
import { services } from "@/lib/constants";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

export function ServicesSection() {
  return (
    <section className={SECTION.padding} aria-labelledby="services-heading">
      <div className={SECTION.container}>
        {/* Header */}
        <div className={SECTION.header}>
          <h2
            id="services-heading"
            className={TYPOGRAPHY.h2}
          >
            Our <span className={HIGHLIGHT.wrapper}>
              Services
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            Professional cleaning services tailored to your needs
          </p>
        </div>

        {/* Services Accordion */}
        <div className="max-w-3xl mx-auto mb-16">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {services.map((service, idx) => (
              <AccordionItem
                key={service.title || idx}
                value={`item-${idx}`}
                className="border border-neon-mint-400/20 rounded-2xl px-6 bg-gradient-to-br from-dark-elevated to-dark-surface overflow-hidden"
              >
                <AccordionTrigger className="hover:no-underline text-left text-light-text hover:text-neon-mint-400 transition-colors py-6">
                  {service.title}
                </AccordionTrigger>
                <AccordionContent className="pb-6 pt-2">
                  <p className="text-light-muted leading-relaxed">
                    {service.description}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
