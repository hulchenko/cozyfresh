"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={`px-3 py-2 rounded-md text-sm font-medium hover:bg-brand-pinkLight/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
        pathname === href ? "underline decoration-brand-pink" : ""
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 bg-brand-ivory/80 backdrop-blur supports-[backdrop-filter]:bg-brand-ivory/60 border-b">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="font-heading text-xl sm:text-2xl">
          Crystal <span className="text-brand-pink">Clean</span>
        </Link>
        <nav className="hidden sm:flex items-center gap-2">
          {link("/", "Home")}
          <a href="/#services" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-brand-pinkLight/40">
            Services
          </a>
          <a href="/#gallery" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-brand-pinkLight/40">
            Gallery
          </a>
          <a href="/#testimonials" className="px-3 py-2 rounded-md text-sm font-medium hover:bg-brand-pinkLight/40">
            Reviews
          </a>
        </nav>
        <Link href="/contact" className="btn btn-primary" aria-label="Go to contact page">
          Contact
        </Link>
      </div>
    </header>
  );
}
