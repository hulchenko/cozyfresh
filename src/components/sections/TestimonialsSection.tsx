import { UnderlineDecoration } from "@/components/icons";
import { StarRating } from "@/components/StarRating";
import {
  getInitials,
  getReviewSourceLabel,
  reviews as reviewsData,
} from "@/lib/reviews";
import { Text, textRoles } from "@/components/ui/text";
import { HIGHLIGHT } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Section, SectionSubtitle } from "@/components/ui/section";

const MOBILE_PREVIEW_COUNT = 2;
const DESKTOP_PREVIEW_COUNT = 6;

export function TestimonialsSection() {
  const { reviews } = reviewsData;
  const hasMoreOnMobile = reviews.length > MOBILE_PREVIEW_COUNT;
  const hasMoreOnDesktop = reviews.length > DESKTOP_PREVIEW_COUNT;

  return (
    <Section spacing="compact" aria-labelledby="testimonials-heading">
      <Container>
        <div className="mb-6 text-center sm:mb-10">
          <Text role="heading" id="testimonials-heading">
            Kind{" "}
            <span className={HIGHLIGHT.wrapper}>
              words
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </Text>
          <SectionSubtitle>
            Every review here is from someone whose home we cleaned.
          </SectionSubtitle>
        </div>

        {/* "Show more" is a CSS-only checkbox toggle, so this stays a server component. */}
        <div className="group/reviews">
          <input
            id="reviews-expanded"
            type="checkbox"
            className="peer sr-only"
          />

          <div className="grid grid-cols-1 items-start gap-3 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, index) => (
              <figure
                key={`${review.author}-${review.date}`}
                className={cn(
                  "rounded-2xl border border-border bg-card p-4 sm:p-6",
                  index >= MOBILE_PREVIEW_COUNT &&
                    "max-md:hidden max-md:group-has-checked/reviews:block",
                  index >= DESKTOP_PREVIEW_COUNT &&
                    "md:hidden md:group-has-checked/reviews:block"
                )}
              >
                <StarRating rating={review.rating} className="[&_svg]:size-4" />
                <Text
                  role="small"
                  as="blockquote"
                  className="my-3 leading-relaxed text-foreground"
                >
                  {review.text}
                </Text>
                <figcaption className="flex items-center gap-3">
                  <Text
                    role="badge"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground"
                  >
                    {getInitials(review.author)}
                  </Text>
                  <span>
                    <Text
                      role="small"
                      as="span"
                      className="block font-semibold text-foreground"
                    >
                      {review.author}
                    </Text>
                    <Text role="small" as="span" className="block">
                      {getReviewSourceLabel(review.source)}
                    </Text>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>

          {hasMoreOnMobile && (
            <div
              className={cn(
                "mt-4 flex justify-center sm:mt-8",
                !hasMoreOnDesktop && "md:hidden"
              )}
            >
              <label
                htmlFor="reviews-expanded"
                className={`inline-flex h-11 cursor-pointer items-center rounded-md border border-border bg-background px-6 ${textRoles.controlSmall.classes} font-medium shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground group-has-focus-visible/reviews:ring-2 group-has-focus-visible/reviews:ring-ring`}
              >
                <span className="group-has-checked/reviews:hidden">
                  Show more reviews
                </span>
                <span className="hidden group-has-checked/reviews:inline">
                  Show fewer reviews
                </span>
              </label>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}
