"use client";

import Image from "next/image";
import Link from "next/link";
import { format, isAfter, isBefore, isToday } from "date-fns";
import { motion } from "framer-motion";
import { Calendar, MapPin, Ticket } from "lucide-react";

import { cn } from "@/lib/utils";
import type { EventPreview } from "@/lib/search";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

export type EventCardProps = {
  event: EventPreview;
  className?: string;
  priorityImage?: boolean;
};

export function EventCard({ event, className, priorityImage = false }: EventCardProps) {
  const start = new Date(event.startAt);
  const end = new Date(event.endAt);
  const isEventToday = isToday(start);
  const isEventPast = isBefore(end, new Date());
  const isEventUpcoming = isAfter(start, new Date()) && !isEventToday;

  const tags = new Set(event.tags);
  if (event.featured) {
    tags.add("featured");
  }

  let statusLabel: string | null = null;
  if (isEventPast || event.status === "ENDED") {
    statusLabel = "Ended";
  } else if (isEventToday) {
    statusLabel = "Today";
  } else if (event.featured) {
    statusLabel = "Featured";
  }

  const formattedRange = formatEventRange(start, end);
  const location = [event.venue.city, event.venue.country].filter(Boolean).join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      <Card
        className={cn(
          "group grid h-full overflow-hidden border-border/80 bg-card shadow-sm transition hover:shadow-md",
          className
        )}
      >
        <div className="relative aspect-[16/9] overflow-hidden">
          {event.coverUrl ? (
            <Image
              src={event.coverUrl}
              alt={event.title}
              fill
              priority={priorityImage}
              sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 45vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/30 via-muted to-secondary">
              <span className="text-sm font-medium text-primary">Ticketoss Live</span>
            </div>
          )}
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
            {statusLabel && (
              <Badge variant="secondary" className="bg-background/80 backdrop-blur">
                {statusLabel}
              </Badge>
            )}
            {isEventUpcoming && (
              <Badge variant="outline" className="ml-auto bg-background/70 backdrop-blur">
                Upcoming
              </Badge>
            )}
          </div>
        </div>
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="size-4" aria-hidden="true" />
            <span>{formattedRange}</span>
          </div>
          <Link
            href={`/event/${event.slug}`}
            className="text-balance text-xl font-semibold leading-tight tracking-tight text-foreground transition-colors hover:text-primary"
          >
            {event.title}
          </Link>
          <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4" aria-hidden="true" />
            <span>{location || "To be announced"}</span>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {Array.from(tags).map((tag) => (
              <Badge key={tag} variant="outline">
                #{tag}
              </Badge>
            ))}
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between border-t border-border/60 bg-muted/20 p-4">
          <div className="text-sm font-medium text-foreground">
            {renderPriceLabel(event)}
          </div>
          <Button asChild size="sm">
            <Link href={`/event/${event.slug}`} className="inline-flex items-center gap-2">
              <Ticket className="size-4" aria-hidden="true" />
              Buy tickets
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}

function formatEventRange(start: Date, end: Date) {
  const sameDay = start.toDateString() === end.toDateString();
  if (sameDay) {
    return `${format(start, "EEE, MMM d • p")} - ${format(end, "p")}`;
  }

  return `${format(start, "EEE, MMM d • p")} → ${format(end, "EEE, MMM d • p")}`;
}

function renderPriceLabel(event: EventPreview) {
  if (event.priceMin == null && event.priceMax == null) {
    return "Free entry";
  }

  const currency = event.currency ?? "EUR";
  if (event.priceMin != null && event.priceMax != null) {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(event.priceMin) +
      " – " +
      new Intl.NumberFormat("en", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(event.priceMax);
  }

  const amount = event.priceMin ?? event.priceMax ?? 0;
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
