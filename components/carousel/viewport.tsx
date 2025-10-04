"use client";

import React from "react";

import { cn } from "@/lib/utils";

import { useCarouselContext } from "./context";

export type CarouselViewportProps = React.HTMLAttributes<HTMLDivElement> & {
  align?: "start" | "center";
};

export function CarouselViewport({
  className,
  children,
  align = "center",
  ...props
}: CarouselViewportProps) {
  const { slides, setActiveIndex, activeIndex, listId } = useCarouselContext(
    "CarouselViewport"
  );
  const onKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (slides.length === 0) return;

      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex(activeIndex + 1);
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex(activeIndex - 1);
      }
    },
    [activeIndex, setActiveIndex, slides.length]
  );

  return (
    <div
      onKeyDown={onKeyDown}
      className={cn(
        "relative overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className
      )}
      tabIndex={0}
      {...props}
    >
      <ul
        id={listId}
        role="list"
        className={cn(
          "flex gap-6 transition-transform duration-500 ease-out will-change-transform",
          align === "center" && "items-center"
        )}
        style={{
          transform: `translateX(calc(-1 * ${activeIndex} * (100% + var(--carousel-gap, 1.5rem))))`,
          width:
            slides.length > 0
              ? `calc(${slides.length} * 100% + ${Math.max(
                  slides.length - 1,
                  0
                )} * var(--carousel-gap, 1.5rem))`
              : undefined,
        }}
      >
        {children}
      </ul>
    </div>
  );
}
