const TESTIMONIALS = [
  { name: "Emily R.", text: "They made my condo shine. Lovely team and very detail oriented!" },
  { name: "Kamal S.", text: "Booked a deep clean—kitchen and bathrooms look brand new." },
  { name: "Donna P.", text: "Reliable, respectful, and thorough. Highly recommend." },
];

export function TestimonialsSection() {
  return (
    <main className="container mx-auto py-16">
      <h2 className="font-heading text-2xl sm:text-4xl font-normal leading-tight tracking-tight mb-6">
        <span className="text-brand-pink">Happy</span> Clients
      </h2>
      <div className="grid gap-6 sm:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <blockquote key={t.name} className="rounded-xl bg-white p-5 shadow-soft">
            <p className="text-sm">&ldquo;{t.text}&rdquo;</p>
            <footer className="mt-3 text-xs text-gray-600">— {t.name}</footer>
          </blockquote>
        ))}
      </div>
    </main>
  );
}
