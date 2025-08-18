"use client";

import Image from "next/image";
import Link from "next/link";
import NavButton from "./NavButton";
import NavLink from "./NavLink";
import { useRef } from "react";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Hero() {
  const servicesRef = useRef<HTMLButtonElement>(null);
  const scrollToId = useSmoothScroll();
  return (
    <section className="section relative overflow-hidden">
      <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-brand-pink/30 via-brand-pinkLight/30 to-transparent" />
      <div className="container relative grid gap-8 items-center sm:grid-cols-2">
        <div>
          <h1 className="font-heading text-4xl sm:text-5xl leading-tight">
            Sparkling clean, <span className="text-brand-pink">stress-free</span> homes.
          </h1>
          <p className="mt-4 text-lg text-gray-700 max-w-prose">Calgary’s friendly, ladies-run cleaning service. We treat your place like our own.</p>
          <div className="mt-6 flex gap-3">
            <NavLink href="/contact" className="btn btn-primary">
              Book a Clean
            </NavLink>
            <NavButton type="button" className="btn btn-ghost" ref={servicesRef} onClick={() => scrollToId("services")}>
              Our Services
            </NavButton>
          </div>
          <p className="mt-3 text-sm text-gray-600">Fully insured • Supplies included • 100% satisfaction</p>
        </div>
        <div className="relative">
          <Image src="/images/before-1.jpg" alt="Sparkling clean kitchen" width={1200} height={900} priority className="rounded-xl shadow-soft" />
        </div>
      </div>
    </section>
  );
}
