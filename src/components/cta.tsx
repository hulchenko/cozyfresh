import Link from "next/link";

export function CTA() {
  return (
    <section className="section bg-gradient-to-br from-brand-pink/20 via-brand-pinkLight/20 to-transparent">
      <div className="container text-center">
        <h2 className="font-heading text-3xl">Ready for a sparkling home?</h2>
        <p className="mt-2">Quick call or a simple form—whatever is easiest.</p>
        <div className="mt-6 flex gap-3 justify-center">
          <a className="btn btn-primary" href="tel:+18255611781" aria-label="Call Crystal Clean Calgary">
            Call 825-561-1781
          </a>
          <a className="btn btn-ghost" href="mailto:madebycrystalclean@gmail.com">
            Email Us
          </a>
          <Link className="btn btn-ghost" href="/contact">
            Contact Form
          </Link>
        </div>
      </div>
    </section>
  );
}
