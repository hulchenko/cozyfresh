import Image from "next/image";
import { UnderlineDecoration } from "@/components/icons";
import { Text } from "@/components/ui/text";
import { HIGHLIGHT } from "@/lib/styles";
import { Container } from "@/components/ui/container";
import { Section, SectionSubtitle } from "@/components/ui/section";

const FOUNDERS = [
  {
    name: "Natalia",
    photo: "/images/staff-1.webp",
    bio: "Natalia checks every room before we leave.",
  },
  {
    name: "Olena",
    photo: "/images/staff-2.webp",
    bio: "You'll text with her. She listens first, then cleans.",
  },
];

export function AboutSection() {
  return (
    <Section id="about" anchor aria-labelledby="about-heading">
      <Container>
        {/* Header */}
        <div className="text-center mb-4 sm:mb-8">
          <Text role="heading" id="about-heading">
            The two of{" "}
            <span className={HIGHLIGHT.wrapper}>
              us
              <UnderlineDecoration
                className={HIGHLIGHT.underline}
                strokeWidth="10"
              />
            </span>
          </Text>
          <SectionSubtitle>
            We started CozyFresh to clean homes the way we&apos;d want ours
            cleaned
          </SectionSubtitle>
        </div>

        {/* Founders */}
        <div className="grid grid-cols-2 gap-3 sm:gap-10 max-w-2xl mx-auto">
          {FOUNDERS.map(({ name, photo, bio }) => (
            <figure key={name} className="w-full max-w-sm mx-auto">
              <div className="relative aspect-square overflow-hidden rounded-2xl">
                <Image
                  src={photo}
                  alt={`${name}, co-founder of COZYFRESH`}
                  fill
                  loading="lazy"
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 336px"
                />
              </div>
              <figcaption className="pt-3 sm:pt-5">
                <Text role="subheading" className="flex items-baseline gap-3">
                  {name}
                  <Text
                    role="badge"
                    className="font-semibold uppercase tracking-widest text-muted-foreground"
                  >
                    Co-founder
                  </Text>
                </Text>
                <Text role="body" className="mt-2">
                  {bio}
                </Text>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </Section>
  );
}
