"use client";

import Link from "next/link";
import NavLink from "./NavLink";
import NavButton from "./NavButton";
import { usePathname } from "next/navigation";
import { useActiveSection } from "@/context/useActiveSection";
import { useRef } from "react";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Header() {
  const pathname = usePathname();
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const galleryBtnRef = useRef<HTMLButtonElement>(null);
  const testimonialsBtnRef = useRef<HTMLButtonElement>(null);
  const scrollToId = useSmoothScroll();
  const { activeSection } = useActiveSection();

  return (
    <header className="sticky top-0 z-40 bg-brand-ivory/80 backdrop-blur supports-[backdrop-filter]:bg-brand-ivory/60 border-b">
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="font-heading text-xl sm:text-2xl">
          Crystal <span className="text-brand-pink">Clean</span>
        </Link>
        <nav className="hidden sm:flex items-center gap-2">
          <NavLink href="/">Home</NavLink>
          <NavButton ref={servicesBtnRef} onClick={() => scrollToId("services")} active={activeSection === "services"}>
            Services
          </NavButton>
          <NavButton ref={galleryBtnRef} onClick={() => scrollToId("gallery")} active={activeSection === "gallery"}>
            Gallery
          </NavButton>
          <NavButton ref={testimonialsBtnRef} onClick={() => scrollToId("testimonials")} active={activeSection === "testimonials"}>
            Reviews
          </NavButton>
        </nav>
        <NavLink href="/contact" className="btn btn-primary" aria-label="Go to contact page">
          Contact
        </NavLink>
      </div>
    </header>
  );
}
