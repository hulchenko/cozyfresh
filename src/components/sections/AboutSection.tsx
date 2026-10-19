import Image from "next/image";
import {
  QuoteIcon,
  CheckIcon,
  HeartIcon,
  UnderlineDecoration,
} from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

export function AboutSection({
  variant = "individual",
}: {
  variant?: "individual" | "collective";
}) {
  return (
    <section className={SECTION.padding} aria-labelledby="about-heading">
      <div className={SECTION.container}>
        {/* Header */}
        <div className={SECTION.header}>
          <h2 id="about-heading" className={TYPOGRAPHY.h2}>
            The two of{" "}
            <span className={HIGHLIGHT.wrapper}>
              us
              <UnderlineDecoration
                className={HIGHLIGHT.underline}
                strokeWidth="10"
              />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            We started CozyFresh to clean homes the way we&apos;d want ours
            cleaned
          </p>
        </div>

        {/* Team Members */}
        {variant === "collective" ? (
          <div className="max-w-2xl mx-auto mb-16">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-border">
              <div className="relative sm:h-[400px] h-[200px] w-full">
                <Image
                  src="/images/staff-3.webp"
                  alt="Olena and Natalia - COZYFRESH Co-founders"
                  fill
                  loading="lazy"
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 672px"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
                <h3 className={`${TYPOGRAPHY.h3} text-foreground mb-2`}>
                  Olena & Natalia
                </h3>
                <p className={`${TYPOGRAPHY.badge} text-primary mb-2`}>
                  Co-Founders
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Main Content */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="space-y-8">
            {/* Story Content */}
            <div className="space-y-6">
              <p className="text-foreground leading-relaxed text-xl font-light">
                We&apos;re Natalia and Olena. After years of helping Calgary
                families keep their homes, we founded our own cleaning service.
                Our clients know us for being reliable, detail-oriented, and
                always willing to go the extra mile, whether that means
                tackling stubborn pet hair, making kitchens and bathrooms shine,
                or leaving every room feeling fresh and welcoming.
              </p>
            </div>
          </div>
        </div>

        {/* Individual Team Members (Homepage) */}
        {variant === "individual" && (
          <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
            {/* Natalia */}
            <div className="text-center group">
              <div className="relative mb-6 inline-block">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden shadow-xl ring-4 ring-border relative">
                  <Image
                    src="/images/staff-1.webp"
                    alt="Natalia - Co-founder of COZYFRESH"
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="192px"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg">
                  <CheckIcon className="w-6 h-6 text-primary-foreground" />
                </div>
              </div>
              <h3 className={`${TYPOGRAPHY.h3} text-foreground mb-2`}>
                Natalia
              </h3>
              <p className={`${TYPOGRAPHY.badge} text-primary mb-3`}>
                Co-Founder
              </p>
              <p className={TYPOGRAPHY.bodySmall}>
                Natalia checks every room before we leave. Nothing gets past
                her.
              </p>
            </div>

            {/* Olena */}
            <div className="text-center group">
              <div className="relative mb-6 inline-block">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden shadow-xl ring-4 ring-border relative">
                  <Image
                    src="/images/staff-2.webp"
                    alt="Olena - Co-founder of COZYFRESH"
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="192px"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-primary rounded-full flex items-center justify-center shadow-lg">
                  <HeartIcon className="w-6 h-6 text-primary-foreground" />
                </div>
              </div>
              <h3 className={`${TYPOGRAPHY.h3} text-foreground mb-2`}>Olena</h3>
              <p className={`${TYPOGRAPHY.badge} text-primary mb-3`}>
                Co-Founder
              </p>
              <p className={TYPOGRAPHY.bodySmall}>
                She&apos;s who you&apos;ll text with. She listens first, then
                cleans.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
