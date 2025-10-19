"use client";

import { useState, useEffect } from "react";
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

const navItems = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Handle scroll effect for glassmorphism
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setIsDrawerOpen(false);
  }, [pathname]);

  // Close drawer on desktop screen resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        // lg breakpoint
        setIsDrawerOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <>
      {/* Main Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${
          isScrolled
            ? "bg-dark-surface/95 backdrop-blur-xl border-b border-dark-border shadow-lg shadow-black/20"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative w-10 h-10 lg:w-12 lg:h-12">
                <Image
                  src="/icons/dandelion-logo.svg"
                  alt="COZYFRESH Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="font-headline text-xl lg:text-2xl font-bold text-light-text group-hover:text-fresh-yellow transition-colors duration-300">
                COZYFRESH
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative px-4 py-2 text-sm font-medium rounded-full transition-all duration-300 group ${
                      isActive
                        ? "text-fresh-yellow bg-fresh-yellow/10"
                        : "text-light-text hover:text-fresh-yellow hover:bg-dark-elevated"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Menu Drawer - Only visible on small screens */}
            <div className="lg:hidden">
              <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <DrawerTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Toggle navigation menu"
                  >
                    <div className="w-5 h-5 relative flex items-center justify-center">
                      <span
                        className={`absolute block w-5 h-0.5 bg-current transform transition-all duration-300 ${
                          isDrawerOpen ? "rotate-45" : "-translate-y-1.5"
                        }`}
                      />
                      <span
                        className={`absolute block w-5 h-0.5 bg-current transition-all duration-300 ${
                          isDrawerOpen ? "opacity-0" : "opacity-100"
                        }`}
                      />
                      <span
                        className={`absolute block w-5 h-0.5 bg-current transform transition-all duration-300 ${
                          isDrawerOpen ? "-rotate-45" : "translate-y-1.5"
                        }`}
                      />
                    </div>
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="bg-dark-elevated border-dark-border">
                  <DrawerHeader className="border-b border-dark-border">
                    <DrawerTitle className="text-light-text font-headline text-2xl">
                      Menu
                    </DrawerTitle>
                  </DrawerHeader>
                  <nav className="py-4">
                    {navItems.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <DrawerClose asChild key={item.href}>
                          <Link
                            href={item.href}
                            className={`block px-6 py-4 text-base font-medium transition-colors duration-200 ${
                              isActive
                                ? "text-fresh-yellow bg-fresh-yellow/5 border-l-4 border-fresh-yellow"
                                : "text-light-text hover:text-fresh-yellow hover:bg-dark-surface"
                            }`}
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

      {/* Header Spacer */}
      <div className="h-16 lg:h-18" />
    </>
  );
}
