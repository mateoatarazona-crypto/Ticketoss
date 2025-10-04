"use client";

import React from "react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

import { useCarouselContext } from "./context";

export type CarouselSlideProps = {
  title: string;
  children: React.ReactNode;
  className?: string;
};

export function CarouselSlide({ title, children, className }: CarouselSlideProps) {
  const { registerSlide, unregisterSlide, slides, activeIndex } =
    useCarouselContext("CarouselSlide");
  const id = React.useId();
  const ref = React.useRef<HTMLLIElement | null>(null);

  React.useEffect(() => {
    registerSlide({ id, label: title, ref });
    return () => unregisterSlide(id);
  }, [id, registerSlide, title, unregisterSlide]);

  const position = React.useMemo(() => {
    const index = slides.findIndex((slide) => slide.id === id);
    return index === -1 ? 0 : index;
  }, [id, slides]);
  const total = slides.length || 1;
  const isActive = total > 0 && position === activeIndex;

  return (
    <motion.li
      ref={ref}
      layout
      data-active={isActive}
      role="group"
      aria-roledescription="slide"
      aria-label={`${title} (${position + 1} of ${total || 1})`}
      aria-hidden={!isActive}
      className={cn(
        "w-full shrink-0 focus:outline-none",
        isActive ? "opacity-100" : "opacity-40",
        className
      )}
      initial={{ opacity: 0.6, scale: 0.96 }}
      animate={{ opacity: isActive ? 1 : 0.4, scale: isActive ? 1 : 0.96 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {children}
    </motion.li>
  );
}
