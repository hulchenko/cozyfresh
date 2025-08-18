import { useCallback } from "react";

/**
 * Returns a handler to smoothly scroll to an element by id, using useRef if available.
 * Usage: const scrollToId = useSmoothScroll(); scrollToId("services");
 */
export function useSmoothScroll() {
  return useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);
}
