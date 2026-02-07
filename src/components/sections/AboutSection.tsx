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
          <div className="max-w-2xl mx-auto mb-16">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl ring-1 ring-dark-border">
              <div className="relative sm:h-[400px] h-[200px] w-full">
                <Image
                  src="/images/staff-3.webp"
                  alt="Elena and Natalia - COZYFRESH Co-founders"
                  fill
                  loading="lazy"
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 672px"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-dark-bg/90 via-dark-bg/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
                <h3 className={`${TYPOGRAPHY.h3} text-light-text mb-2`}>
                  Elena & Natalia
                </h3>
                <p className={`${TYPOGRAPHY.badge} text-neon-mint-400 mb-2`}>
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
              <p className="text-light-text leading-relaxed text-xl font-light">
                Hi, we&apos;re Elena and Natalia. After years of helping Calgary
                families maintain beautiful homes, we founded our own cleaning
                service. Our clients know us for being reliable,
                detail-oriented, and always willing to go the extra mile—whether
                that means tackling stubborn pet hair, making kitchens and
                bathrooms shine, or leaving every room feeling fresh and
                welcoming.
              </p>
            </div>

            {/* Mission Statement */}
            <div className="relative p-8 bg-gradient-to-br from-neon-mint-400/5 to-neon-mint-400Light/5 border border-neon-mint-400/20 rounded-2xl">
              <div className="absolute top-6 left-6 text-neon-mint-400/20">
                <QuoteIcon className="w-8 h-8" />
              </div>
              <p className="text-light-text leading-relaxed text-md font-light italic pl-12">
                We&apos;re not just cleaners, we&apos;re a team that shows up
                with heart, hustle, and an eye for detail. Whether it&apos;s
                your home, your office, or your Airbnb, we treat your space like
                it&apos;s our own. You&apos;ll feel the difference, not just see
                it.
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
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden shadow-xl ring-4 ring-dark-border relative">
                  <Image
                    src="/images/staff-1.webp"
                    alt="Natalia - Co-founder of COZYFRESH"
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="192px"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-neon-mint-400 rounded-full flex items-center justify-center shadow-lg">
                  <CheckIcon className="w-6 h-6 text-dark-bg" />
                </div>
              </div>
              <h3 className={`${TYPOGRAPHY.h3} text-light-text mb-2`}>
                Natalia
              </h3>
              <p className={`${TYPOGRAPHY.badge} text-neon-mint-400 mb-3`}>
                Co-Founder
              </p>
              <p className={TYPOGRAPHY.bodySmall}>
                Specializes in deep cleaning and organization with meticulous
                attention to detail.
              </p>
            </div>

            {/* Elena */}
            <div className="text-center group">
              <div className="relative mb-6 inline-block">
                <div className="w-48 h-48 mx-auto rounded-full overflow-hidden shadow-xl ring-4 ring-dark-border relative">
                  <Image
                    src="/images/staff-2.webp"
                    alt="Elena - Co-founder of COZYFRESH"
                    fill
                    loading="lazy"
                    className="object-cover"
                    sizes="192px"
                  />
                </div>
                <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-neon-mint-400 rounded-full flex items-center justify-center shadow-lg">
                  <HeartIcon className="w-6 h-6 text-dark-bg" />
                </div>
              </div>
              <h3 className={`${TYPOGRAPHY.h3} text-light-text mb-2`}>Elena</h3>
              <p className={`${TYPOGRAPHY.badge} text-neon-mint-400 mb-3`}>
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
