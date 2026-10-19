import Image from "next/image";
import { UnderlineDecoration } from "@/components/icons";
import { TYPOGRAPHY, SECTION, HIGHLIGHT } from "@/lib/styles";

const FOUNDERS = [
  {
    name: "Natalia",
    photo: "/images/staff-1.webp",
    bio: "Natalia checks every room before we leave. Nothing gets past her.",
  },
  {
    name: "Olena",
    photo: "/images/staff-2.webp",
    bio: "She's who you'll text with. She listens first, then cleans.",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className={`${SECTION.padding} ${SECTION.anchorOffset}`}
      aria-labelledby="about-heading"
    >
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

        {/* Main Content */}
        <div className="max-w-2xl mx-auto mb-8 sm:mb-16">
          <div className="space-y-8">
            {/* Story Content */}
            <div className="space-y-6">
              <p className="text-foreground leading-relaxed text-base sm:text-xl text-center">
                We&apos;re Natalia and Olena. After years of helping Calgary
                families keep their homes, we founded our own cleaning service.
                Our clients know us for being reliable, detail-oriented, and
                always willing to go the extra mile, whether that means tackling
                stubborn pet hair, making kitchens and bathrooms shine, or
                leaving every room feeling fresh and welcoming.
              </p>
            </div>
          </div>
        </div>

        {/* Founders */}
        <div className="grid grid-cols-2 gap-3 sm:gap-10 max-w-2xl mx-auto">
          {FOUNDERS.map(({ name, photo, bio }) => (
            <figure key={name} className="w-full max-w-sm mx-auto">
              <div className="relative aspect-square overflow-hidden rounded-2xl">
                <Image
                  src={photo}
                  alt={`${name} - Co-founder of COZYFRESH`}
                  fill
                  loading="lazy"
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 336px"
                />
              </div>
              <figcaption className="pt-3 sm:pt-5">
                <h3 className="flex items-baseline gap-3 text-lg sm:text-2xl font-semibold tracking-tight text-foreground">
                  {name}
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                    Co-founder
                  </span>
                </h3>
                <p className={`${TYPOGRAPHY.body} mt-2 text-sm sm:text-base`}>
                  {bio}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
