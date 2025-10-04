import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function AdminEventsPage() {
  const events = await prisma.event.findMany({
    orderBy: [{ startAt: "desc" }],
    include: {
      organizer: true,
      _count: {
        select: { ticketTypes: true, orders: true },
      },
    },
  });

  if (!events) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">Gestión de eventos</h2>
          <p className="text-sm text-muted-foreground">
            Crea, edita y mantiene el catálogo público de Ticketoss.
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/admin/events/new">Nuevo evento</Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {events.map((event) => (
          <Card key={event.id} className="border-border/60">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-foreground">
                  {event.title}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {event.organizer?.name ?? "Sin organizador"}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <Badge variant="secondary" className={cn(event.status === "PUBLISHED" && "bg-emerald-100 text-emerald-700")}>{event.status}</Badge>
                <span>{formatDate(event.startAt)}</span>
                <span className="hidden sm:inline" aria-hidden>
                  ·
                </span>
                <span>{event._count.ticketTypes} tipos de ticket</span>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                <span>
                  Slug: <code className="font-mono text-xs text-foreground">{event.slug}</code>
                </span>
                <span>Cobertura: {event.coverUrl ? "con imagen" : "pendiente"}</span>
                <span>{event.priceMin ? `Desde ${new Intl.NumberFormat("es-ES", { style: "currency", currency: event.currency ?? "EUR", maximumFractionDigits: 0 }).format(Number(event.priceMin))}` : "Entrada gratuita"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button asChild size="sm" variant="secondary">
                  <Link href={`/event/${event.slug}`} target="_blank">
                    Ver en sitio
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href={`/admin/events/${event.id}`}>Editar</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {events.length === 0 && (
          <Card>
            <CardContent className="p-6 text-center text-sm text-muted-foreground">
              No hay eventos todavía. Crea el primero para comenzar.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
