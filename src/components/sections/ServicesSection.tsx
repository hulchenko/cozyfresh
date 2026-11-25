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
              services
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            Weekly upkeep and move-out cleaning, done properly
          </p>
        </div>

        {/* Services */}
        <ul className="mx-auto mb-8 max-w-4xl divide-y divide-border border-y border-border sm:mb-16">
          {services.map((service) => (
            <li
              key={service.title}
              className="grid gap-1 py-4 sm:grid-cols-[1fr_2fr] sm:items-baseline sm:gap-8 sm:py-6"
            >
              <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-semibold text-foreground sm:text-xl">
                {service.title}
                {service.popular && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    Most popular
                  </span>
                )}
              </h3>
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
