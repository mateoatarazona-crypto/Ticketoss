import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EventStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import type { EventPreview } from "@/lib/search";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { EventCard } from "@/components/event-card";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { slug } = params;
  const organizer = await prisma.organizer.findUnique({ where: { slug } });

  if (!organizer) {
    return { title: "Organizer not found" };
  }

  return {
    title: `${organizer.name}`,
    description: organizer.tagline ?? `Discover events hosted by ${organizer.name}.`,
    alternates: { canonical: `/organizer/${organizer.slug}` },
  };
}

type PageProps = {
  params: { slug: string };
};

export default async function OrganizerPage({ params }: PageProps) {
  const { slug } = params;
  const organizer = await prisma.organizer.findUnique({
    where: { slug },
    include: {
      events: {
        where: { status: { in: [EventStatus.PUBLISHED, EventStatus.ENDED] } },
        include: {
          venue: true,
          organizer: true,
        },
        orderBy: [{ startAt: "asc" }],
      },
    },
  });

  if (!organizer) {
    notFound();
  }

  const events: EventPreview[] = organizer.events.map((event) => ({
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.excerpt ?? event.description,
    coverUrl: event.coverUrl,
    priceMin: event.priceMin ? Number(event.priceMin) : null,
    priceMax: event.priceMax ? Number(event.priceMax) : null,
    currency: event.currency,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    status: event.status,
    featured: event.featured,
    tags: event.tags,
    organizer: {
      id: organizer.id,
      name: organizer.name,
      slug: organizer.slug,
      avatarUrl: organizer.avatarUrl,
    },
    venue: {
      id: event.venue?.id ?? null,
      name: event.venue?.name ?? null,
      city: event.venue?.city ?? null,
      country: event.venue?.country ?? null,
    },
  }));

  return (
    <main className="space-y-10 px-4 pb-16 pt-10 sm:px-6 lg:px-12">
      <section className="rounded-3xl border border-border/70 bg-card/70 p-8 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-4">
            <Badge variant="secondary">Organizer</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {organizer.name}
            </h1>
            {organizer.tagline && (
              <p className="text-lg text-muted-foreground">{organizer.tagline}</p>
            )}
            <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              <span>{organizer.followers.toLocaleString()} followers</span>
              <Separator orientation="vertical" className="h-4" />
              <span>{events.length} events</span>
            </div>
          </div>
          <div className="flex gap-3">
            {organizer.website && (
              <Button asChild variant="outline">
                <a href={organizer.website} target="_blank" rel="noreferrer">
                  Visit website
                </a>
              </Button>
            )}
            <Button asChild>
              <a href="#events">Upcoming events</a>
            </Button>
          </div>
        </div>
      </section>

      <section id="events" className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Events by {organizer.name}
          </h2>
          <span className="text-sm text-muted-foreground">
            Sorted by start date
          </span>
        </div>
        {events.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border/70 bg-muted/40 p-12 text-center">
            <p className="text-lg font-medium text-foreground">No events published yet.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Follow {organizer.name} to be the first to hear about new experiences.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
