import { UnderlineDecoration } from "@/components/icons";
import { services } from "@/lib/constants";
import { Text } from "@/components/ui/text";
import { SECTION, HIGHLIGHT } from "@/lib/styles";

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
          <Text role="heading" id="services-heading">
            Our{" "}
            <span className={HIGHLIGHT.wrapper}>
              services
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </Text>
          <Text role="body" className={SECTION.subtitle}>
            Weekly upkeep and move-out cleaning, done properly
          </Text>
        </div>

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
      </div>
    </section>
  );
}
