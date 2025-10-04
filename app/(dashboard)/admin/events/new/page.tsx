import { redirect } from "next/navigation";

import { prisma } from "@/lib/db";

import { AdminEventForm } from "@/components/admin/event-form";

export default async function NewEventPage() {
  const [organizers, venues] = await Promise.all([
    prisma.organizer.findMany(),
    prisma.venue.findMany(),
  ]);

  if (organizers.length === 0) {
    redirect("/admin/events");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Nuevo evento</h2>
        <p className="text-sm text-muted-foreground">
          Completa la información principal y publica cuando esté listo.
        </p>
      </div>
      <AdminEventForm organizers={organizers} venues={venues} />
    </div>
  );
}
