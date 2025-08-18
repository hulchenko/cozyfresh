"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

// Sections you want to track
const SECTIONS = ["services", "gallery", "testimonials"] as const;
type Section = (typeof SECTIONS)[number] | null;

interface ActiveSectionContextValue {
  activeSection: Section;
  setActiveSection: (section: Section) => void;
}

const ActiveSectionContext = createContext<ActiveSectionContextValue | undefined>(undefined);

export function ActiveSectionProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<Section>(null);

  // Scrollspy: update activeSection as user scrolls
  useEffect(() => {
    const handleScroll = () => {
      let found: Section = null;
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 80 && rect.bottom > 80) {
            found = id;
            break;
          }
        }
      }
      setActiveSection(found);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return <ActiveSectionContext.Provider value={{ activeSection, setActiveSection }}>{children}</ActiveSectionContext.Provider>;
}

export function useActiveSection() {
  const ctx = useContext(ActiveSectionContext);
  if (!ctx) throw new Error("useActiveSection must be used within ActiveSectionProvider");
  return ctx;
}
