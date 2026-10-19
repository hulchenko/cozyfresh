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
    <section
      id="services"
      className={`${SECTION.padding} ${SECTION.anchorOffset}`}
      aria-labelledby="services-heading"
    >
      <div className={SECTION.container}>
        {/* Header */}
        <div className={SECTION.header}>
          <h2 id="services-heading" className={TYPOGRAPHY.h2}>
            Our{" "}
            <span className={HIGHLIGHT.wrapper}>
              Services
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            From weekly upkeep to move-out day, done properly
          </p>
        </div>

        {/* Services Accordion */}
        <div className="max-w-3xl mx-auto mb-8 sm:mb-16">
          <Accordion
            type="single"
            collapsible
            className="w-full space-y-2 sm:space-y-4"
          >
            {services.map((service, idx) => (
              <AccordionItem
                key={service.title || idx}
                value={`item-${idx}`}
                className="border border-primary/20 rounded-2xl px-4 sm:px-6 bg-gradient-to-br from-muted to-card overflow-hidden"
              >
                <AccordionTrigger className="hover:no-underline text-left text-foreground hover:text-primary transition-colors py-4 sm:py-6">
                  {service.title}
                </AccordionTrigger>
                <AccordionContent className="pb-4 pt-2 sm:pb-6">
                  <p className="text-muted-foreground leading-relaxed">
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
