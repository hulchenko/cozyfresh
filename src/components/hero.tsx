"use client";

import Image from "next/image";
import NavButton from "./NavButton";
import NavLink from "./NavLink";
import { useRef } from "react";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Hero() {
  const servicesRef = useRef<HTMLButtonElement>(null);
  const scrollToId = useSmoothScroll();
  return (
    <section className="relative overflow-hidden bg-brand-ivory min-h-screen flex flex-col justify-center items-center text-center">
      <div className="container relative flex flex-col items-center justify-center flex-1">
        <div className="z-10 w-full flex flex-col items-center">
          <h1 className="font-heading text-5xl sm:text-7xl font-bold leading-tight text-gray-900 tracking-tight max-w-3xl">
            Luxury Cleaning for Your <span className="text-brand-pink">Home</span>
          </h1>
          <p className="mt-6 text-sm text-gray-700 max-w-prose">
            We guarantee a spotless environment every time. Calgary’s friendly, ladies-run cleaning service. We treat your place like our own.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center w-full">
            <NavLink href="/contact" className="btn btn-primary text-lg px-8 py-3 shadow-md">
              Book Now
            </NavLink>
          </div>
        </div>
      </div>
    </section>
  );
}
