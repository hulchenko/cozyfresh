import { UnderlineDecoration } from "@/components/icons";
import { TestimonialsList } from "@/components/sections/TestimonialsList";
import { fallbackReviews } from "@/lib/fallbackReviews";
import { SECTION, TYPOGRAPHY, HIGHLIGHT } from "@/lib/styles";

export function TestimonialsSection() {
  return (
    <section className="py-8 sm:py-12" aria-labelledby="testimonials-heading">
      <div className={SECTION.container}>
        <div className="mb-6 text-center sm:mb-10">
          <h2 id="testimonials-heading" className={TYPOGRAPHY.h2}>
            Kind{" "}
            <span className={HIGHLIGHT.wrapper}>
              words
              <UnderlineDecoration className={HIGHLIGHT.underline} />
            </span>
          </h2>
          <p className={TYPOGRAPHY.subtitle}>
            Every review here is from someone whose home we cleaned.
          </p>
        </div>

        <TestimonialsList reviews={fallbackReviews.reviews} />
      </div>
    </section>
  );
}
