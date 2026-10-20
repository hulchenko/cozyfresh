"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { navItems, COMPANY_NAME } from "@/lib/constants";

export function Header() {
  const pathname = usePathname();

  // The admin dashboard has its own header.
  if (pathname.startsWith("/admin/dashboard")) return null;

  return (
    <header className="fixed left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-[72px] lg:h-20">
          <Link href="/" className="flex items-center gap-3 group">
            <BrandLogo className="w-11 h-11 lg:w-[52px] lg:h-[52px]" priority />
            <div className="hidden sm:block font-headline text-2xl lg:text-[26px] font-bold text-foreground group-hover:text-primary transition-colors duration-300">
              {COMPANY_NAME}
            </div>
          </Link>

          <nav aria-label="Main" className="flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const isBookCTA = item.href === "/book-service";

              if (isBookCTA) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`ml-1 sm:ml-2 px-4 sm:px-5 py-2.5 text-lg lg:text-[19px] font-bold rounded-full border transition-colors ${
                      isActive
                        ? "border-transparent bg-accent text-accent-foreground"
                        : "border-primary text-primary hover:bg-primary/10"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3.5 sm:px-5 py-2.5 text-lg lg:text-[19px] font-semibold rounded-full transition-colors duration-300 ${
                    isActive
                      ? "text-accent-foreground bg-accent"
                      : "text-foreground hover:text-primary hover:bg-muted"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
