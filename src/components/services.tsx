const SERVICES = [
  { title: "Standard Clean", desc: "Dust, vacuum, mop, bathrooms & kitchen reset." },
  { title: "Deep Clean", desc: "Inside appliances, baseboards, grout attention." },
  { title: "Move In / Out", desc: "Top-to-bottom detail for a perfect handover." },
  { title: "Office Cleaning", desc: "Workspaces, washrooms, shared areas." },
];

export function Services() {
  return (
    <section id="services" className="section">
      <div className="container">
        <h2 className="font-heading text-3xl mb-6">Services</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <div key={s.title} className="rounded-xl bg-white p-5 shadow-soft">
              <h3 className="font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-gray-700">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
