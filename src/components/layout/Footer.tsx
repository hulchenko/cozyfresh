import Image from "next/image";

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
              <svg
                className="w-3.5 h-3.5 mr-1.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
              825-561-1781
            </a>

            <div className="hidden sm:block w-px h-3 bg-dark-border" />

            <a
              href="mailto:cozyfreshcleaningcorp@gmail.com"
              className="flex items-center text-light-subtle hover:text-neon-mint-400 transition-colors"
            >
              <svg
                className="w-3.5 h-3.5 mr-1.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              cozyfreshcleaningcorp@gmail.com
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
