import Image from "next/image";

const pairs = [
  {
    before: "/images/before-1.jpg",
    after: "/images/after-1.jpg",
    label: "Kitchen refresh",
  },
  {
    before: "/images/before-2.jpg",
    after: "/images/after-2.jpg",
    label: "Bathroom glow-up",
  },
];

const videos = [
  {
    src: "https://cdn.coverr.co/videos/coverr-cleaning-the-kitchen-7948/1080p.mp4",
    label: "Quick wipe-down",
  },
];

export function Gallery() {
  return (
    <section id="gallery" className="section bg-white">
      <div className="container">
        <h2 className="font-heading text-3xl mb-6">Before & After</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {pairs.map((p, i) => (
            <figure key={i} className="rounded-xl overflow-hidden bg-brand-ivory border">
              <div className="grid grid-cols-2">
                <Image src={p.before} alt={`${p.label} — before`} width={800} height={600} className="object-cover h-full" />
                <Image src={p.after} alt={`${p.label} — after`} width={800} height={600} className="object-cover h-full" />
              </div>
              <figcaption className="px-4 py-2 text-sm text-center">{p.label}</figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {videos.map((v, i) => (
            <figure key={i} className="rounded-xl overflow-hidden bg-brand-ivory border">
              <video controls playsInline preload="metadata" className="w-full h-auto" aria-label={v.label}>
                <source src={v.src} type="video/mp4" />
              </video>
              <figcaption className="px-4 py-2 text-sm text-center">{v.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
