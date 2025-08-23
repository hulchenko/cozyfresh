"use client";

import NavButton from "./NavButton";
import NavLink from "./NavLink";
import { useRef } from "react";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Footer() {
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const galleryBtnRef = useRef<HTMLButtonElement>(null);
  const scrollToId = useSmoothScroll();
  return (
    <footer className="border-t bg-brand-ivory/90">
      <div className="container py-10 grid gap-8 sm:grid-cols-4">
        <div>
          <h3 className="font-heading text-2xl mb-2 text-brand-pink">Crystal Clean Calgary</h3>
          <p className="text-sm text-gray-700">Ladies-run cleaning service. Friendly, detailed, sparkling results.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-2 text-brand-gold">Contact</h4>
          <ul className="space-y-1 text-sm">
            <li>
              <a href="tel:+18255611781" className="hover:underline">
                📞 825-561-1781
              </a>
            </li>
            <li>
              <a href="mailto:madebycrystalclean@gmail.com" className="hover:underline">
                ✉️ madebycrystalclean@gmail.com
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-2 text-brand-gold">Quick Links</h4>
          <ul className="space-y-1 text-sm">
            <li>
              <NavLink href="/">Home</NavLink>
            </li>
            <li>
              <NavButton
                ref={servicesBtnRef}
                onClick={() => scrollToId("services")}
                className="hover:underline bg-transparent border-0 p-0 m-0 text-inherit cursor-pointer"
              >
                Services
              </NavButton>
            </li>
            <li>
              <NavButton
                ref={galleryBtnRef}
                onClick={() => scrollToId("gallery")}
                className="hover:underline bg-transparent border-0 p-0 m-0 text-inherit cursor-pointer"
              >
                Gallery
              </NavButton>
            </li>
            <li>
              <NavLink href="/contact">Contact</NavLink>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-2 text-brand-gold">Follow Us</h4>
          <ul className="space-y-1 text-sm">
            <li>
              <a href="https://instagram.com/" className="hover:underline" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              <a href="https://facebook.com/" className="hover:underline" target="_blank" rel="noopener noreferrer">
                Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container py-6 text-xs text-gray-600">© {new Date().getFullYear()} Crystal Clean Calgary. All rights reserved.</div>
      </div>
    </footer>
  );
}
