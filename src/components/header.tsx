"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import NavLink from "./NavLink";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Our Services" },
  { href: "/contact", label: "Contact Us" },
];

export function Header() {
  const pathname = usePathname();
  const baseNavLinkClass = "px-3 py-2 rounded-md text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-all";
  return (
    <header className="sticky top-0 z-40 bg-brand-pinkLighter w-full">
      <div className="flex h-16 items-center justify-between max-w-screen-2xl mx-auto px-4">
        <Link href="/" className="font-heading text-xl sm:text-2xl">
          Crystal <span className="text-brand-pink">Clean</span>
        </Link>
        <nav className="hidden sm:flex items-center gap-2">
          {navLinks.map(({ href, label }) => {
            const isActive = pathname === href;
            const underlineClass = isActive ? "underline decoration-brand-pink" : "hover:underline hover:decoration-brand-pink hover:decoration-2";
            const className = baseNavLinkClass + " " + underlineClass;

            return (
              <NavLink key={href} href={href} className={className}>
                {label}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
