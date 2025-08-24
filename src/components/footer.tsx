"use client";

import NavButton from "./NavButton";
import NavLink from "./NavLink";
import { useRef } from "react";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Footer() {
  return (
    <footer className="border-t bg-brand-ivory/90 w-full mt-auto">
      <div className="container flex flex-col sm:flex-row items-center justify-between gap-2 py-3 text-sm">
        <div className="text-gray-500 text-left max-w-xl text-xs sm:text-sm">
          Proudly Canadian, women-led, and locally owned in Calgary — bringing care, trust, and sparkle to every home.
        </div>
        <div className="flex flex-col items-end text-right min-w-[180px]">
          <a href="tel:+18255611781" className="hover:underline whitespace-nowrap">
            📞 825-561-1781
          </a>
          <a href="mailto:madebycrystalclean@gmail.com" className="hover:underline whitespace-nowrap">
            ✉️ madebycrystalclean@gmail.com
          </a>
        </div>
      </div>
      <div className="border-t w-full">
        <div className="container py-2 text-center text-xs text-gray-500">© 2025 Crystal Clean Calgary. All rights reserved.</div>
      </div>
    </footer>
  );
}
