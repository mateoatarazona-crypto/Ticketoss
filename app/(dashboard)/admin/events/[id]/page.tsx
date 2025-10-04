import { notFound } from "next/navigation";

import { prisma } from "@/lib/db";

import { AdminEventForm } from "@/components/admin/event-form";

export default async function EditEventPage({ params }: { params: { id: string } }) {
  const [event, organizers, venues] = await Promise.all([
    prisma.event.findUnique({ where: { id: params.id } }),
    prisma.organizer.findMany(),
    prisma.venue.findMany(),
  ]);

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Editar evento</h2>
        <p className="text-sm text-muted-foreground">Actualiza el contenido y la disponibilidad de este evento.</p>
      </div>
      <AdminEventForm
        event={{
          id: event.id,
          title: event.title,
          slug: event.slug,
          description: event.description,
          excerpt: event.excerpt,
          coverUrl: event.coverUrl,
          startAt: event.startAt.toISOString(),
          endAt: event.endAt.toISOString(),
          organizerId: event.organizerId,
          venueId: event.venueId,
          status: event.status,
          tags: event.tags,
          priceMin: event.priceMin ? Number(event.priceMin) : null,
          priceMax: event.priceMax ? Number(event.priceMax) : null,
          currency: event.currency,
        }}
        organizers={organizers}
        venues={venues}
      />
    </div>
  );
}
