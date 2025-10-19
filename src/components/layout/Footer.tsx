import Image from "next/image";
import { PhoneIcon, EmailIcon } from "@/components/icons";

export function Footer() {
  return (
    <footer className="bg-dark-surface border-t border-dark-border mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Single Row Layout */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo and Brand */}
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8">
              <Image
                src="/icons/dandelion-logo.svg"
                alt="COZYFRESH Logo"
                fill
                className="object-contain"
              />
            </div>
            <div className="flex flex-col">
              <div className="font-headline text-base font-bold text-light-text">
                COZYFRESH
              </div>
              <p className="text-xs text-light-subtle">
                © 2025 All rights reserved.
              </p>
            </div>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-xs">
            <a
              href="tel:+18255611781"
              className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              <PhoneIcon className="w-3.5 h-3.5 mr-1.5" />
              825-561-1781
            </a>

            <div className="hidden sm:block w-px h-3 bg-dark-border" />

            <a
              href="mailto:cozyfreshcleaningcorp@gmail.com"
              className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              <EmailIcon className="w-3.5 h-3.5 mr-1.5" />
              cozyfreshcleaningcorp@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
