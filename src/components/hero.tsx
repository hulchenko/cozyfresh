"use client";

import Image from "next/image";
import NavButton from "./NavButton";
import NavLink from "./NavLink";
import { useRef } from "react";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-ivory min-h-screen flex flex-col justify-center items-center text-center">
      <div className="absolute inset-0 pointer-events-none select-none z-0">
        <div className="w-full h-full relative">
          <img
            src="/images/img-1.jpeg"
            alt="bg1"
            width={200}
            height={200}
            className="absolute left-[10%] top-[12%] rotate-[-8deg] shadow-lg rounded-xl opacity-80"
            style={{ zIndex: 1 }}
          />
          <img
            src="/images/img-2.jpeg"
            alt="bg2"
            width={200}
            height={200}
            className="absolute left-[60%] top-[8%] rotate-[12deg] shadow-md rounded-lg opacity-70"
            style={{ zIndex: 2 }}
          />
          <img
            src="/images/img-3.jpeg"
            alt="bg3"
            width={200}
            height={200}
            className="absolute left-[30%] top-[5%] rotate-[-4deg] shadow-lg rounded-xl opacity-75"
            style={{ zIndex: 3 }}
          />
          <img
            src="/images/img-4.jpeg"
            alt="bg4"
            width={200}
            height={200}
            className="absolute left-[80%] top-[40%] rotate-[7deg] shadow-md rounded-lg opacity-70"
            style={{ zIndex: 2 }}
          />
          <img
            src="/images/img-5.jpeg"
            alt="bg5"
            width={200}
            height={200}
            className="absolute left-[15%] top-[55%] rotate-[-15deg] shadow-lg rounded-xl opacity-80"
            style={{ zIndex: 1 }}
          />
          <img
            src="/images/img-6.jpeg"
            alt="bg6"
            width={200}
            height={200}
            className="absolute left-[60%] top-[60%] rotate-[10deg] shadow-md rounded-lg opacity-70"
            style={{ zIndex: 2 }}
          />
        </div>
      </div>
      <div className="container relative flex flex-col items-center justify-center flex-1 z-10">
        {/* Overlay for readability on small screens */}
        <div className="absolute inset-0 bg-white/80 rounded-xl lg:hidden" aria-hidden />
        <div className="w-full flex flex-col items-center relative">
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
