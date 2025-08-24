const TESTIMONIALS = [
  { name: "Jane D.", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit." },
  { name: "John D.", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit." },
  { name: "Jamie D.", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit." },
];

export function TestimonialsSection() {
  return (
    <section className="py-16">
      <div className="container mx-auto">
        <h2 className="font-heading text-2xl sm:text-4xl font-normal leading-tight tracking-tight mb-6">
          Happy <span className="text-brand-pink">Clients</span>
        </h2>
      </div>
      <div className="relative overflow-x-hidden -mx-4 sm:-mx-6 lg:-mx-8">
        <div className="testimonial-carousel-infinite animate-testimonial-carousel hover:[animation-play-state:paused] px-4 sm:px-6 lg:px-8">
          {TESTIMONIALS.map((t, i) => (
            <blockquote key={i + t.name} className="rounded-xl bg-white p-5 shadow-soft w-[320px] flex-shrink-0">
              <p className="text-sm">&ldquo;{t.text}&rdquo;</p>
              <footer className="mt-3 text-xs text-gray-600">— {t.name}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
