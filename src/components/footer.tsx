"use client";

import Link from "next/link";
import { useRef } from "react";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

export function Footer() {
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const galleryBtnRef = useRef<HTMLButtonElement>(null);
  const scrollToId = useSmoothScroll();
  return (
    <footer className="border-t">
      <div className="container py-10 grid gap-6 sm:grid-cols-3">
        <div>
          <h3 className="font-heading text-lg mb-2">Crystal Clean Calgary</h3>
          <p className="text-sm">Ladies-run cleaning service. Friendly, detailed, sparkling results.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Contact</h4>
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
          <h4 className="font-semibold mb-2">Quick Links</h4>
          <ul className="space-y-1 text-sm">
            <li>
              <button
                type="button"
                className="hover:underline bg-transparent border-0 p-0 m-0 text-inherit cursor-pointer"
                ref={servicesBtnRef}
                onClick={() => scrollToId("services")}
              >
                Services
              </button>
            </li>
            <li>
              <button
                type="button"
                className="hover:underline bg-transparent border-0 p-0 m-0 text-inherit cursor-pointer"
                ref={galleryBtnRef}
                onClick={() => scrollToId("gallery")}
              >
                Gallery
              </button>
            </li>
            <li>
              <Link href="/contact" className="hover:underline">
                Book a clean
              </Link>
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
