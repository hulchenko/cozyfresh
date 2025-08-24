const TESTIMONIALS = [
  { name: "Emily R.", text: "They made my condo shine. Lovely team and very detail oriented!" },
  { name: "Kamal S.", text: "Booked a deep clean—kitchen and bathrooms look brand new." },
  { name: "Donna P.", text: "Reliable, respectful, and thorough. Highly recommend." },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="section bg-brand-pinkLighter">
      <div className="container">
        <h2 className="font-heading text-3xl mb-6">Happy Clients</h2>
        <div className="grid gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <blockquote key={t.name} className="rounded-xl bg-white p-5 shadow-soft">
              <p className="text-sm">&ldquo;{t.text}&rdquo;</p>
              <footer className="mt-3 text-xs text-gray-600">— {t.name}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
