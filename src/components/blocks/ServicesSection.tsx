import { Accordion } from "@/components/ui/accordion";
import { AccordionCard } from "@/components/ui/accordion-card";
import { UnderlineDecoration } from "@/components/icons";
import { services } from "@/lib/constants";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

export function ServicesSection() {
  return (
    <section className={SECTION.padding} aria-labelledby="services-heading">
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
            Professional cleaning services tailored to your needs
          </p>
        </div>

        {/* Services Accordion */}
        <div className="max-w-3xl mx-auto mb-16">
          <Accordion type="single" collapsible className="w-full space-y-4">
            {services.map((service, idx) => (
              <AccordionCard
                key={service.title || idx}
                value={`item-${idx}`}
                trigger={service.title}
              >
                <p className="text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </AccordionCard>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
