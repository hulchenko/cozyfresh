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
            About{" "}
            <span className={HIGHLIGHT.wrapper}>
              Us
              <UnderlineDecoration
                className={HIGHLIGHT.underline}
                strokeWidth="10"
              />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            A women-owned Calgary business built on trust and care
          </p>
        </div>

        {/* Team Members */}
        {variant === "collective" ? (
          <div className="mx-auto mb-16 max-w-2xl">
            <div className="relative overflow-hidden rounded-2xl shadow-2xl ring-1 ring-border">
              <div className="relative h-[200px] w-full sm:h-[400px]">
                <Image
                  src="/images/staff-3.webp"
                  alt="Elena and Natalia - COZYFRESH Co-founders"
                  fill
                  loading="lazy"
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 672px"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
                <h3 className={`${TYPOGRAPHY.h3} mb-2 text-foreground`}>
                  Elena & Natalia
                </h3>
                <p className={`${TYPOGRAPHY.badge} mb-2 text-primary`}>
                  Co-Founders
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {/* Main Content */}
        <div className="mx-auto mb-16 max-w-4xl">
          <div className="space-y-8">
            {/* Story Content */}
            <div className="space-y-6">
              <p className="text-xl font-light leading-relaxed text-foreground">
                Hi, we&apos;re Elena and Natalia. After years of helping Calgary
                families maintain beautiful homes, we founded our own cleaning
                service. Our clients know us for being reliable,
                detail-oriented, and always willing to go the extra mile—whether
                that means tackling stubborn pet hair, making kitchens and
                bathrooms shine, or leaving every room feeling fresh and
                welcoming.
              </p>
            </div>
          </div>
        </div>

        {/* Individual Team Members (Homepage) */}
        {variant === "individual" && (
          <div className="mx-auto grid max-w-4xl gap-12 md:grid-cols-2">
            {/* Natalia */}
            <div className="group text-center">
              <div className="relative mb-6 inline-block">
                <div className="relative mx-auto h-48 w-48 overflow-hidden rounded-full shadow-xl ring-4 ring-border">
                  <Image
                    src="/images/staff-1.webp"
                    alt="Natalia - Co-founder of COZYFRESH"
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="192px"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary shadow-lg">
                  <CheckIcon className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
              <h3 className={`${TYPOGRAPHY.h3} mb-2 text-foreground`}>
                Natalia
              </h3>
              <p className={`${TYPOGRAPHY.badge} mb-3 text-primary`}>
                Co-Founder
              </p>
              <p className={TYPOGRAPHY.bodySmall}>
                Specializes in deep cleaning and organization with meticulous
                attention to detail.
              </p>
            </div>

            {/* Elena */}
            <div className="group text-center">
              <div className="relative mb-6 inline-block">
                <div className="relative mx-auto h-48 w-48 overflow-hidden rounded-full shadow-xl ring-4 ring-border">
                  <Image
                    src="/images/staff-2.webp"
                    alt="Elena - Co-founder of COZYFRESH"
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="192px"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary shadow-lg">
                  <HeartIcon className="h-6 w-6 text-primary-foreground" />
                </div>
              </div>
              <h3 className={`${TYPOGRAPHY.h3} mb-2 text-foreground`}>Elena</h3>
              <p className={`${TYPOGRAPHY.badge} mb-3 text-primary`}>
                Co-Founder
              </p>
              <p className={TYPOGRAPHY.bodySmall}>
                Focuses on client relationships and ensuring every customer
                feels valued.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
