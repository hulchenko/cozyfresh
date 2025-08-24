"use client";

import { useState } from "react";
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
  const [open, setOpen] = useState(false);
  const baseNavLinkClass = "px-3 py-2 rounded-md text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold transition-all";
  return (
    <header className="sticky top-0 z-40 bg-brand-pinkLighter w-full">
      <div className="container flex h-16 items-center justify-between mx-auto">
        <Link href="/" className="font-logo flex items-center gap-1 text-xl sm:text-2xl">
          <span>Crystal</span> <span className="text-brand-pink">Clean</span>
        </Link>
        {/* Desktop nav */}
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
        {/* Mobile menu button */}
        <button
          className="sm:hidden flex items-center justify-center p-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          aria-label="Open navigation menu"
          onClick={() => setOpen(true)}
        >
          <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-brand-dark">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
      {/* Modal for mobile nav */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-xl shadow-xl p-8 w-11/12 max-w-xs relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <button
              className="absolute top-3 right-3 p-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
              aria-label="Close navigation menu"
              onClick={() => setOpen(false)}
            >
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <nav className="flex flex-col gap-4 mt-4 w-full">
              {navLinks.map(({ href, label }) => {
                const isActive = pathname === href;
                const underlineClass = isActive ? "underline decoration-brand-pink" : "hover:underline hover:decoration-brand-pink hover:decoration-2";
                const className = baseNavLinkClass + " text-lg w-full text-center " + underlineClass;
                return (
                  <NavLink key={href} href={href} className={className} onClick={() => setOpen(false)}>
                    {label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
