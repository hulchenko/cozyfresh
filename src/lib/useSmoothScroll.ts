import { useCallback } from "react";
import { useActiveSection } from "@/context/useActiveSection";

/**
 * Returns a handler to smoothly scroll to an element by id and set active section.
 * Usage: const scrollToId = useSmoothScroll(); scrollToId("services");
 */
export function useSmoothScroll() {
  const { setActiveSection } = useActiveSection();
  return useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        setActiveSection(id as any);
      }
    },
    [setActiveSection]
  );
}
