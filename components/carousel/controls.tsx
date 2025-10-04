"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

import { useCarouselContext } from "./context";

export type CarouselButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export function CarouselPreviousButton({ className, ...props }: CarouselButtonProps) {
  const { activeIndex, setActiveIndex, slides, listId } = useCarouselContext(
    "CarouselPreviousButton"
  );

  return (
    <button
      type="button"
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full border border-border bg-background/90 shadow-sm transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      onClick={() => setActiveIndex(activeIndex - 1)}
      aria-controls={listId}
      aria-label="Show previous slide"
      disabled={slides.length === 0}
      {...props}
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      <span className="sr-only">Previous slide</span>
    </button>
  );
}

export function CarouselNextButton({ className, ...props }: CarouselButtonProps) {
  const { activeIndex, setActiveIndex, slides, listId } = useCarouselContext(
    "CarouselNextButton"
  );

  return (
    <button
      type="button"
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full border border-border bg-background/90 shadow-sm transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      onClick={() => setActiveIndex(activeIndex + 1)}
      aria-controls={listId}
      aria-label="Show next slide"
      disabled={slides.length === 0}
      {...props}
    >
      <ChevronRight className="size-4" aria-hidden="true" />
      <span className="sr-only">Next slide</span>
    </button>
  );
}

export function CarouselIndicators({ className }: { className?: string }) {
  const { slides, activeIndex, setActiveIndex, listId } = useCarouselContext(
    "CarouselIndicators"
  );

  return (
    <div className={cn("flex items-center gap-2", className)} role="tablist">
      {slides.map((slide, index) => (
        <button
          key={slide.id}
          type="button"
          className={cn(
            "h-2.5 w-2.5 rounded-full transition",
            index === activeIndex
              ? "bg-primary"
              : "bg-muted hover:bg-muted-foreground/50"
          )}
          aria-controls={listId}
          aria-label={`Go to slide ${index + 1}: ${slide.label}`}
          aria-pressed={index === activeIndex}
          onClick={() => setActiveIndex(index)}
        >
          <span className="sr-only">Slide {index + 1}</span>
        </button>
      ))}
    </div>
  );
}
