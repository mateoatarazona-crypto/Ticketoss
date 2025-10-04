"use client";

import React from "react";

import { cn } from "@/lib/utils";

import {
  CarouselProvider,
  type CarouselSlideRegistration,
} from "./context";

export type CarouselProps = {
  children: React.ReactNode;
  className?: string;
  label: string;
  defaultIndex?: number;
};

export function Carousel({
  children,
  className,
  label,
  defaultIndex = 0,
}: CarouselProps) {
  const listId = React.useId();
  const [slides, setSlides] = React.useState<CarouselSlideRegistration[]>([]);
  const [activeIndex, setActiveIndexState] = React.useState(defaultIndex);
  const [announcement, setAnnouncement] = React.useState<string | null>(null);
  const shouldFocusRef = React.useRef(false);
  const isInitialMount = React.useRef(true);
  const gap = "1.5rem";

  const clampIndex = React.useCallback(
    (index: number) => {
      if (slides.length === 0) return 0;
      const wrapped = ((index % slides.length) + slides.length) % slides.length;
      return wrapped;
    },
    [slides.length]
  );

  const setActiveIndex = React.useCallback(
    (index: number) => {
      shouldFocusRef.current = true;
      setActiveIndexState((current) => {
        const next = clampIndex(index);
        return current === next ? current : next;
      });
    },
    [clampIndex]
  );

  const registerSlide = React.useCallback(
    (registration: CarouselSlideRegistration) => {
      setSlides((current) => {
        if (current.find((slide) => slide.id === registration.id)) {
          return current;
        }
        return [...current, registration];
      });
    },
    []
  );

  const unregisterSlide = React.useCallback((id: string) => {
    setSlides((current) => current.filter((slide) => slide.id !== id));
  }, []);

  React.useEffect(() => {
    const currentSlide = slides[clampIndex(activeIndex)];
    if (!currentSlide?.ref.current) return;

    const index = slides.indexOf(currentSlide);
    currentSlide.ref.current.setAttribute("tabindex", "0");
    if (!isInitialMount.current && shouldFocusRef.current) {
      currentSlide.ref.current.focus({ preventScroll: false });
    }
    setAnnouncement(
      `${index + 1} of ${slides.length}: ${currentSlide.label}`
    );

    slides.forEach((slide, slideIndex) => {
      if (slideIndex !== index && slide.ref.current) {
        slide.ref.current.setAttribute("tabindex", "-1");
      }
    });

    shouldFocusRef.current = false;
    isInitialMount.current = false;
  }, [activeIndex, clampIndex, slides]);

  const value = React.useMemo(
    () => ({
      listId,
      slides,
      activeIndex: clampIndex(activeIndex),
      setActiveIndex,
      registerSlide,
      unregisterSlide,
    }),
    [activeIndex, clampIndex, listId, registerSlide, slides, unregisterSlide, setActiveIndex]
  );

  return (
    <CarouselProvider value={value}>
      <section
        className={cn(
          "relative flex flex-col gap-6", className
        )}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        style={{
          "--carousel-gap": gap,
        } as React.CSSProperties}
      >
        <div aria-live="polite" className="sr-only">
          {announcement}
        </div>
        {children}
      </section>
    </CarouselProvider>
  );
}
