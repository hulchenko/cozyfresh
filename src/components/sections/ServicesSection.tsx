import { UnderlineDecoration } from "@/components/icons";
import { services } from "@/lib/constants";
import { Text } from "@/components/ui/text";
import { HIGHLIGHT } from "@/lib/styles";
import { Container } from "@/components/ui/container";
import { Section, SectionHeader } from "@/components/ui/section";

export function ServicesSection() {
  return (
    <Section id="services" anchor aria-labelledby="services-heading">
      <Container>
        <SectionHeader
          id="services-heading"
          subtitle="Weekly upkeep and move-out cleaning, done properly"
        >
          Our{" "}
          <span className={HIGHLIGHT.wrapper}>
            services
            <UnderlineDecoration className={HIGHLIGHT.underline} />
          </span>
        </SectionHeader>

        {/* Services */}
        <ul className="mx-auto mb-8 max-w-4xl divide-y divide-border border-y border-border sm:mb-16">
          {services.map((service) => (
            <li
              key={service.title}
              className="grid gap-1 py-4 sm:grid-cols-[1fr_2fr] sm:items-baseline sm:gap-8 sm:py-6"
            >
              <Text
                role="subheading"
                className="flex flex-wrap items-center gap-x-3 gap-y-1"
              >
                {service.title}
                {service.popular && (
                  <Text
                    role="badge"
                    className="rounded-full bg-primary/10 px-2.5 py-0.5 font-semibold text-primary"
                  >
                    Most popular
                  </Text>
                )}
              </Text>
              <p className="leading-relaxed text-muted-foreground">
                {service.description}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
