import Image from "next/image";

export function Footer() {
  return (
    <footer className="bg-dark-surface border-t border-dark-border mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Logo and Brand */}
        <div className="py-6 flex flex-col items-center gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10">
              <Image
                src="/icons/dandelion-logo.svg"
                alt="COZYFRESH Logo"
                fill
                className="object-contain"
              />
            </div>
            <div className="font-headline text-xl font-bold text-light-text">
              COZYFRESH
            </div>
          </div>
          <p className="font-headline text-sm italic text-light-subtle text-center">
            From Cleanliness Comes Love. From Love Comes Happiness.
          </p>
        </div>

        {/* Contact Info */}
        <div className="py-4">
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
            <a
              href="tel:+18255611781"
              className="flex items-center text-light-subtle hover:text-fresh-yellow transition-colors group text-sm"
            >
              <svg
                className="w-4 h-4 mr-2 text-light-subtle group-hover:text-fresh-yellow transition-colors"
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
              <span>825-561-1781</span>
            </a>

            <a
              href="mailto:cozyfreshcleaningcorp@gmail.com"
              className="flex items-center text-light-subtle hover:text-fresh-yellow transition-colors group text-sm"
            >
              <svg
                className="w-4 h-4 mr-2 text-light-subtle group-hover:text-fresh-yellow transition-colors"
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
              <span>cozyfreshcleaningcorp@gmail.com</span>
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-dark-border py-3">
          <div className="text-center text-xs text-light-subtle">
            © 2025 COZYFRESH CLEANING CORP. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
