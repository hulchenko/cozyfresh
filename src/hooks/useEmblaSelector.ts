import { useCallback, useSyncExternalStore } from "react";
import type { UseEmblaCarouselType } from "embla-carousel-react";

type EmblaApi = NonNullable<UseEmblaCarouselType[1]>;

/**
 * Reads a primitive from an Embla carousel and re-renders when the carousel
 * selects a slide or re-initialises. `fallback` is used until the API exists
 * (including on the server).
 */
export function useEmblaSelector<T extends string | number | boolean>(
  api: UseEmblaCarouselType[1],
  select: (api: EmblaApi) => T,
  fallback: T
): T {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!api) return () => {};
      api.on("select", onChange).on("reInit", onChange);
      return () => {
        api.off("select", onChange).off("reInit", onChange);
      };
    },
    [api]
  );

  return useSyncExternalStore(
    subscribe,
    () => (api ? select(api) : fallback),
    () => fallback
  );
}
