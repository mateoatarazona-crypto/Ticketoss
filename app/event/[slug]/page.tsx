import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { Calendar, Clock, MapPin } from "lucide-react";

import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { CheckoutButton } from "./checkout-button";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { slug } = params;
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      organizer: true,
      venue: true,
    },
  });

  if (!event) {
    return {
      title: "Event not found",
    };
  }

  const location = [event.venue?.city, event.venue?.country]
    .filter(Boolean)
    .join(", ");

  return {
    title: `${event.title}`,
    description: event.excerpt ?? event.description.slice(0, 160),
    openGraph: {
      title: event.title,
      description: event.excerpt ?? event.description,
      url: `/event/${event.slug}`,
      images: [
        {
          url: `/event/${event.slug}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: event.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: event.title,
      description: event.excerpt ?? event.description,
      images: [`/event/${event.slug}/opengraph-image`],
    },
    alternates: {
      canonical: `/event/${event.slug}`,
    },
    other: {
      "event:startDate": event.startAt.toISOString(),
      "event:location": location,
    },
  };
}

type PageProps = {
  params: { slug: string };
};

export default async function EventDetailPage({ params }: PageProps) {
  const { slug } = params;
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      organizer: true,
      venue: true,
      ticketTypes: {
        orderBy: { price: "asc" },
      },
    },
  });

  if (!event) {
    notFound();
  }

  const start = new Date(event.startAt);
  const end = new Date(event.endAt);
  const location = [event.venue?.name, event.venue?.city, event.venue?.country]
    .filter(Boolean)
    .join(", ");

  return (
    <main className="space-y-12 pb-16">
      <section className="relative h-[480px] overflow-hidden">
        {event.coverUrl ? (
          <Image
            src={event.coverUrl}
            alt={event.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-secondary/20 to-background" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/40 to-background" />
        <div className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col justify-end gap-6 px-4 pb-14 sm:px-6 lg:px-0">
          <Badge variant="secondary" className="w-fit bg-background/60 backdrop-blur">
            {format(start, "MMM d, yyyy")}
          </Badge>
          <h1 className="text-pretty text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {event.title}
          </h1>
          <p className="max-w-3xl text-lg text-muted-foreground">
            {event.excerpt ?? event.description}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="inline-flex items-center gap-2 rounded-full bg-background/70 px-4 py-2">
              <Calendar className="size-4" aria-hidden="true" />
              <span>
                {format(start, "EEEE, MMMM d")} · {format(start, "p")}
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-background/70 px-4 py-2">
              <Clock className="size-4" aria-hidden="true" />
              <span>
                Ends {format(end, "p")}
              </span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-background/70 px-4 py-2">
              <MapPin className="size-4" aria-hidden="true" />
              <span>{location || "Venue to be announced"}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-12 px-4 sm:px-6 lg:grid-cols-[2fr,1fr] lg:px-0">
        <article className="space-y-8 text-base leading-relaxed text-muted-foreground">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">About this event</h2>
            <Separator />
            {event.description
              .split("\n")
              .filter(Boolean)
              .map((paragraph: string, index: number) => (
                <p key={index}>{paragraph}</p>
              ))}
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {event.tags.map((tag: string) => (
                <Badge key={tag} variant="outline">
                  #{tag}
                </Badge>
              ))}
            </div>
          </div>
        </article>
        <aside className="space-y-6 rounded-3xl border border-border/60 bg-card/70 p-6 shadow-sm backdrop-blur">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Tickets
            </p>
            <div className="space-y-4" id="tickets">
              {event.ticketTypes.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-2xl border border-border/60 bg-background/60 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {ticket.name}
                      </p>
                      {ticket.description && (
                        <p className="text-xs text-muted-foreground">{ticket.description}</p>
                      )}
                    </div>
                    <span className="text-lg font-semibold text-foreground">
                      {formatCurrency(Number(ticket.price), ticket.currency)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {ticket.quantityTotal - ticket.quantitySold} of {ticket.quantityTotal} remaining
                  </p>
                  <CheckoutButton eventId={event.id} ticketTypeId={ticket.id} />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3 rounded-2xl border border-border/60 bg-background/50 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Organizer
            </p>
            <p className="text-lg font-semibold text-foreground">
              {event.organizer.name}
            </p>
            <Button variant="outline" className="w-full" asChild>
              <a href={`/organizer/${event.organizer.slug}`}>View profile</a>
            </Button>
          </div>
        </aside>
      </section>
    </main>
  );
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
