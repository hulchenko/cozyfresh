"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { cn } from "@/lib/utils";

type EmblaCarouselType = NonNullable<UseEmblaCarouselType[1]>;
type EmblaEventType = Parameters<EmblaCarouselType["on"]>[0];

type Slide = {
  src: string;
  alt: string;
  /** CSS object-position, keeps the subject in frame when a photo is cropped to a square. */
  position?: string;
};

const SLIDES: Slide[] = [
  {
    src: "/images/cozyfresh-2.jpg",
    alt: "Bright kitchen with a spotless marble countertop",
  },
  {
    src: "/images/cozyfresh-6.jpg",
    alt: "Clean modern bathroom with a freestanding tub",
  },
  {
    src: "/images/cozyfresh-5.jpg",
    alt: "Freshly cleaned double vanity with brass fixtures",
  },
  {
    src: "/images/cozyfresh-1.jpg",
    alt: "Tidy bedroom with a made bed and a large window",
  },
  {
    src: "/images/cozyfresh-9.jpg",
    alt: "Spotless bathroom sink with neatly folded towels",
    position: "center 45%",
  },
  {
    src: "/images/cozyfresh-3.jpg",
    alt: "Clean, open basement with fresh floors and a laundry area",
  },
  {
    src: "/images/cozyfresh-7.jpg",
    alt: "Bright bathroom with marble tile, a walk-in shower and a plant",
  },
  {
    src: "/images/cozyfresh-4.jpg",
    alt: "Gleaming black cooktop and built-in oven",
    position: "center 55%",
  },
  {
    src: "/images/cozyfresh-10.jpg",
    alt: "Neatly organized walk-in closet with shoes and clothing",
    position: "center 40%",
  },
  {
    src: "/images/cozyfresh-8.jpg",
    alt: "Tidy laundry room with washer, dryer and utility sink",
  },
  {
    src: "/images/cozyfresh-11.jpg",
    alt: "Stainless steel stove with spotless backsplash",
    position: "center 62%",
  },
];

const AUTOPLAY_DELAY_MS = 3000;

// Below this width slides sit side by side at full strength, no scale/fade.
const TWEEN_MEDIA_QUERY = "(min-width: 640px)";

// How much a slide shrinks / fades per slide-width of distance from the center.
const SCALE_PER_SLIDE = 0.15;
const OPACITY_PER_SLIDE = 0.35;
const MIN_SCALE = 0.7;
const MIN_OPACITY = 0.3;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "center" },
    [
      Autoplay({
        delay: AUTOPLAY_DELAY_MS,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const tweenNodes = useRef<HTMLElement[]>([]);

  const setTweenNodes = useCallback((api: EmblaCarouselType) => {
    tweenNodes.current = api
      .slideNodes()
      .map((slide) => slide.querySelector<HTMLElement>("[data-tween]")!);
  }, []);

  // Scale + fade each slide by its distance from the carousel's center.
  const tween = useCallback(
    (api: EmblaCarouselType, eventName?: EmblaEventType) => {
      const engine = api.internalEngine();
      const scrollProgress = api.scrollProgress();
      const slidesInView = api.slidesInView();
      const snapCount = api.scrollSnapList().length;
      const isScrollEvent = eventName === "scroll";
      const tweenEnabled = window.matchMedia(TWEEN_MEDIA_QUERY).matches;

      api.scrollSnapList().forEach((scrollSnap, snapIndex) => {
        let diffToTarget = scrollSnap - scrollProgress;

        engine.slideRegistry[snapIndex].forEach((slideIndex) => {
          if (isScrollEvent && !slidesInView.includes(slideIndex)) return;

          // Looping: measure distance across the seam, not the long way round.
          engine.slideLooper.loopPoints.forEach((loopItem) => {
            const target = loopItem.target();
            if (slideIndex === loopItem.index && target !== 0) {
              const sign = Math.sign(target);
              if (sign === -1) diffToTarget = scrollSnap - (1 + scrollProgress);
              if (sign === 1) diffToTarget = scrollSnap + (1 - scrollProgress);
            }
          });

          const node = tweenNodes.current[slideIndex];
          if (!node) return;

          if (!tweenEnabled) {
            node.style.transform = "";
            node.style.opacity = "";
            return;
          }

          const distance = Math.abs(diffToTarget) * snapCount; // in slides
          const scale = clamp(1 - distance * SCALE_PER_SLIDE, MIN_SCALE, 1);
          const opacity = clamp(
            1 - distance * OPACITY_PER_SLIDE,
            MIN_OPACITY,
            1
          );
          node.style.transform = `scale(${scale})`;
          node.style.opacity = String(opacity);
        });
      });
    },
    []
  );

  const onSelect = useCallback(() => {
    if (emblaApi) setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;

    setTweenNodes(emblaApi);
    tween(emblaApi);
    onSelect();

    emblaApi
      .on("reInit", setTweenNodes)
      .on("reInit", tween)
      .on("reInit", onSelect)
      .on("scroll", tween)
      .on("slideFocus", tween)
      .on("select", onSelect);

    return () => {
      emblaApi
        .off("reInit", setTweenNodes)
        .off("reInit", tween)
        .off("reInit", onSelect)
        .off("scroll", tween)
        .off("slideFocus", tween)
        .off("select", onSelect);
    };
  }, [emblaApi, setTweenNodes, tween, onSelect]);

  // Respect users who ask their OS to reduce motion: no autoplay.
  useEffect(() => {
    if (!emblaApi) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const autoplay = emblaApi.plugins().autoplay;
      if (query.matches) autoplay?.stop();
      else autoplay?.play();
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, [emblaApi]);

  return (
    <div
      className="relative w-full max-w-xl mx-auto"
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos of our cleaning work"
    >
      <div
        ref={emblaRef}
        className="overflow-hidden pt-2 pb-4 sm:pt-4 sm:pb-10 sm:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      >
        <div className="flex touch-pan-y">
          {SLIDES.map((slide, index) => (
            <div
              key={slide.src}
              className="min-w-0 flex-[0_0_88%] px-1 sm:flex-[0_0_68%] sm:px-2"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${SLIDES.length}`}
              onClick={() => {
                if (index !== selectedIndex) emblaApi?.scrollTo(index);
              }}
            >
              <div
                data-tween
                className="relative aspect-[4/3] sm:aspect-square overflow-hidden rounded-3xl shadow-md sm:shadow-xl ring-1 ring-border will-change-transform"
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  className="object-cover"
                  style={{ objectPosition: slide.position }}
                  // Only the first slide is the LCP candidate; the rest load lazily.
                  preload={index === 0}
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 576px) 88vw, 392px"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dots */}
      <div className="relative -mt-4 hidden justify-center gap-2 sm:flex">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.src}
            type="button"
            onClick={() => emblaApi?.scrollTo(index)}
            aria-label={`Show photo ${index + 1}`}
            aria-current={index === selectedIndex ? "true" : undefined}
            className={cn(
              "h-2 rounded-full transition-all",
              index === selectedIndex
                ? "w-6 bg-primary"
                : "w-2 bg-primary/30 hover:bg-primary/50"
            )}
          />
        ))}
      </div>
    </div>
  );
}
