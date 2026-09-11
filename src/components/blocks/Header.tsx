"use client";

import { useState, useEffect, startTransition } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { navItems, COMPANY_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    startTransition(() => {
      setIsDrawerOpen(false);
    });
  }, [pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsDrawerOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      <header className="fixed left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-b border-border shadow-lg shadow-black/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative w-10 h-10 lg:w-12 lg:h-12">
                <Image
                  src="/icons/dandelion-logo.svg"
                  alt={`${COMPANY_NAME} Logo`}
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="font-headline text-xl lg:text-2xl font-bold text-foreground group-hover:text-accent transition-colors duration-300">
                {COMPANY_NAME}
              </div>
            </Link>

            <nav className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const isBookCTA = item.href === "/book-service";

                if (isBookCTA) {
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "ml-2 px-5 py-2 text-base font-semibold rounded-full transition-colors",
                        isActive
                          ? "bg-accent text-accent-foreground"
                          : "bg-primary text-primary-foreground hover:bg-accent"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative px-4 py-2 text-base font-medium rounded-full transition-all duration-300 group",
                      isActive
                        ? "text-accent bg-accent/10"
                        : "text-foreground hover:text-accent hover:bg-popover"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="lg:hidden">
              <Drawer
                open={isDrawerOpen}
                onOpenChange={setIsDrawerOpen}
                modal={false}
                shouldScaleBackground={false}
              >
                <DrawerTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Toggle navigation menu"
                    className="hover:bg-transparent focus:bg-transparent target:bg-transparent hover:text-white"
                  >
                    <div className="w-5 h-5 relative flex items-center justify-center">
                      <span
                        className={cn(
                          "absolute block w-5 h-0.5 bg-current transform transition-all duration-300",
                          isDrawerOpen ? "rotate-45" : "-translate-y-1.5"
                        )}
                      />
                      <span
                        className={cn(
                          "absolute block w-5 h-0.5 bg-current transition-all duration-300",
                          isDrawerOpen ? "opacity-0" : "opacity-100"
                        )}
                      />
                      <span
                        className={cn(
                          "absolute block w-5 h-0.5 bg-current transform transition-all duration-300",
                          isDrawerOpen ? "-rotate-45" : "translate-y-1.5"
                        )}
                      />
                    </div>
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="bg-popover border-border">
                  <DrawerHeader className="border-b border-border">
                    <DrawerTitle className="text-foreground font-headline text-2xl">
                      Menu
                    </DrawerTitle>
                  </DrawerHeader>
                  <nav className="py-4">
                    {navItems.map((item) => {
                      const isActive = pathname === item.href;
                      const isBookCTA = item.href === "/book-service";

                      if (isBookCTA) {
                        return (
                          <DrawerClose asChild key={item.href}>
                            <Link
                              href={item.href}
                              className={cn(
                                "block mx-6 mb-2 px-6 py-3 text-base font-semibold rounded-full text-center transition-colors duration-200",
                                isActive
                                  ? "bg-accent text-accent-foreground"
                                  : "bg-primary text-primary-foreground hover:bg-accent"
                              )}
                            >
                              {item.label}
                            </Link>
                          </DrawerClose>
                        );
                      }

                      return (
                        <DrawerClose asChild key={item.href}>
                          <Link
                            href={item.href}
                            className={cn(
                              "block px-6 py-4 text-base font-medium transition-colors duration-200",
                              isActive
                                ? "text-accent bg-accent/5 border-l-4 border-accent"
                                : "text-foreground hover:text-accent hover:bg-card"
                            )}
                          >
                            {item.label}
                          </Link>
                        </DrawerClose>
                      );
                    })}
                  </nav>
                </DrawerContent>
              </Drawer>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
