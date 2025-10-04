"use client";

import React from "react";

import type { EventPreview } from "@/lib/search";
import { cn } from "@/lib/utils";

import { EventCard } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";

export type EventsGridProps = {
  initialEvents: EventPreview[];
  total: number;
  page: number;
  pageSize: number;
  filters: Record<string, string | undefined>;
};

export function EventsGrid({
  initialEvents,
  total,
  page,
  pageSize,
  filters,
}: EventsGridProps) {
  const [events, setEvents] = React.useState(initialEvents);
  const [currentPage, setCurrentPage] = React.useState(page);
  const [hasMore, setHasMore] = React.useState(initialEvents.length < total);
  const [isLoading, setIsLoading] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    setEvents(initialEvents);
    setCurrentPage(page);
    setHasMore(initialEvents.length < total);
  }, [initialEvents, page, total, filters]);

  const fetchNext = React.useCallback(async () => {
    if (isLoading || !hasMore) return;
    const nextPage = currentPage + 1;
    setIsLoading(true);

    const params = new URLSearchParams({
      ...Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== undefined && value !== "")
      ),
      page: String(nextPage),
      pageSize: String(pageSize),
    });

    const response = await fetch(`/api/events?${params.toString()}`, {
      next: { revalidate: 60 },
    });
    if (!response.ok) {
      setIsLoading(false);
      return;
    }

    const data = await response.json();
    setEvents((prev) => [...prev, ...data.items]);
    setCurrentPage(data.page);
    setHasMore(data.hasMore);
    setIsLoading(false);
  }, [currentPage, filters, hasMore, isLoading, pageSize]);

  React.useEffect(() => {
    if (!hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          fetchNext();
        }
      },
      { rootMargin: "240px" }
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, [fetchNext, hasMore]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <section className="space-y-8">
      <div
        className={cn(
          "grid gap-6",
          "sm:grid-cols-2",
          "lg:grid-cols-3",
          "xl:grid-cols-4"
        )}
      >
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
        {events.length === 0 && !isLoading && (
          <div className="col-span-full rounded-3xl border border-dashed border-border/60 bg-muted/30 p-10 text-center text-sm text-muted-foreground">
            No encontramos eventos con los filtros seleccionados. Prueba cambiando las fechas o tags.
          </div>
        )}
        {isLoading &&
          Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={`skeleton-${index}`} className="h-[360px] rounded-3xl" />
          ))}
      </div>
      <div ref={sentinelRef} aria-hidden="true" />
      <div className="flex justify-center">
        {hasMore ? (
          <Button onClick={fetchNext} disabled={isLoading} variant="outline">
            {isLoading ? "Loading…" : "Load more events"}
          </Button>
        ) : (
          totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <span className="text-sm text-muted-foreground">
                    Showing {events.length} of {total} events
                  </span>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )
        )}
      </div>
    </section>
  );
}
