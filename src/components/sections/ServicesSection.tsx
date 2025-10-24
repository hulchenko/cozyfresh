import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { UnderlineDecoration } from "@/components/icons";
import { services } from "@/lib/constants";

export function ServicesSection() {
  return (
    <section className="pt-24 pb-16" aria-labelledby="services-heading">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2
            id="services-heading"
            className="font-heading text-4xl sm:text-5xl font-light leading-tight tracking-tight mb-4"
          >
            Our <span className="text-neon-mint-400 relative inline-block">
              Services
              <UnderlineDecoration className="text-neon-mint-400/40 -bottom-3" />
            </span>
          </h2>
          <p className="text-light-muted text-lg max-w-2xl mx-auto">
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
