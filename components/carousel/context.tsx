"use client";

import React from "react";

export type CarouselSlideRegistration = {
  id: string;
  label: string;
  ref: React.RefObject<HTMLLIElement | null>;
};

export type CarouselContextValue = {
  listId: string;
  slides: CarouselSlideRegistration[];
  activeIndex: number;
  setActiveIndex: (index: number) => void;
  registerSlide: (registration: CarouselSlideRegistration) => void;
  unregisterSlide: (id: string) => void;
};

const CarouselContext = React.createContext<CarouselContextValue | null>(null);

export function useCarouselContext(component: string) {
  const context = React.useContext(CarouselContext);

  if (!context) {
    throw new Error(`${component} must be used within <Carousel>`);
  }

  return context;
}

export function CarouselProvider({
  value,
  children,
}: {
  value: CarouselContextValue;
  children: React.ReactNode;
}) {
  return <CarouselContext.Provider value={value}>{children}</CarouselContext.Provider>;
}
