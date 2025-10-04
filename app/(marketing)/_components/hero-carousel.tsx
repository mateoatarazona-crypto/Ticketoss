"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, Play } from "lucide-react";

import type { EventPreview } from "@/lib/search";
import {
  Carousel,
  CarouselIndicators,
  CarouselNextButton,
  CarouselPreviousButton,
  CarouselSlide,
  CarouselViewport,
} from "@/components/carousel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type HeroCarouselProps = {
  events: EventPreview[];
};

export function HeroCarousel({ events }: HeroCarouselProps) {
  if (events.length === 0) {
    return null;
  }

  return (
    <Carousel label="Featured events" className="gap-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-muted-foreground">
            Featured this week
          </p>
          <h1 className="mt-3 text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Experiences that move communities
          </h1>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <CarouselPreviousButton />
          <CarouselNextButton />
        </div>
      </div>
      <CarouselViewport className="rounded-3xl border border-border/60">
        {events.map((event) => (
          <CarouselSlide key={event.id} title={event.title} className="px-0">
            <HeroSlide event={event} />
          </CarouselSlide>
        ))}
      </CarouselViewport>
      <div className="flex items-center justify-between">
        <CarouselIndicators />
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Play className="size-4" aria-hidden="true" />
          Swipe or use arrows to explore
        </div>
      </div>
    </Carousel>
  );
}

type HeroSlideProps = {
  event: EventPreview;
};

function HeroSlide({ event }: HeroSlideProps) {
  const start = new Date(event.startAt);
  const location = [event.venue.city, event.venue.country].filter(Boolean).join(", ");

  return (
    <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.8fr,1fr]">
      <div className="relative overflow-hidden rounded-3xl border border-border/60">
        {event.coverUrl ? (
          <Image
            src={event.coverUrl}
            alt={event.title}
            fill
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-primary/40 via-primary/20 to-transparent" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/85 via-background/20 to-transparent" />
        <motion.div
          initial={{ opacity: 0, translateY: 16 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative z-10 flex h-full flex-col justify-end p-8 text-foreground"
        >
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Calendar className="size-4" aria-hidden="true" />
            <span>{start.toLocaleString(undefined, {
              weekday: "short",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}</span>
          </div>
          <h2 className="mt-4 text-pretty text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
            {event.title}
          </h2>
          <p className="mt-3 max-w-xl text-pretty text-base text-muted-foreground">
            {event.description}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2 rounded-full bg-background/60 px-4 py-2">
              <MapPin className="size-4" aria-hidden="true" />
              {location || "Venue TBA"}
            </span>
            {event.featured && <Badge variant="secondary">Featured</Badge>}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild size="lg">
              <Link href={`/event/${event.slug}`}>View details</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href={`/event/${event.slug}#tickets`}>Buy tickets</Link>
            </Button>
          </div>
        </motion.div>
      </div>
      <aside className="flex flex-col justify-between gap-6 rounded-3xl border border-border/60 bg-card/70 p-6 backdrop-blur">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Organizer</p>
          <Link
            href={`/organizer/${event.organizer.slug}`}
            className="mt-3 text-lg font-semibold text-foreground hover:text-primary"
          >
            {event.organizer.name}
          </Link>
          <div className="mt-4 flex flex-wrap gap-2">
            {event.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="outline" className="uppercase tracking-wide">
                #{tag}
              </Badge>
            ))}
          </div>
        </div>
        <div className="space-y-2 rounded-2xl border border-border/60 bg-background/80 p-4">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Tickets from</p>
          <p className="text-2xl font-semibold text-foreground">
            {renderPrice(event)}
          </p>
          <p className="text-sm text-muted-foreground">Secure checkout via Stripe</p>
        </div>
      </aside>
    </div>
  );
}

function renderPrice(event: EventPreview) {
  if (event.priceMin == null) {
    return "Free";
  }

  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: event.currency ?? "EUR",
    maximumFractionDigits: 0,
  }).format(event.priceMin);
}
