import type { OrganizerPreview } from "@/lib/search";

import { OrganizerPill } from "@/components/organizer-pill";

export type PopularOrganizersProps = {
  organizers: OrganizerPreview[];
};

export function PopularOrganizers({ organizers }: PopularOrganizersProps) {
  if (organizers.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
            Community builders
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            Organizers you should follow
          </h2>
        </div>
        <span className="text-sm text-muted-foreground">
          Curated by the Ticketoss editorial team
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {organizers.map((organizer) => (
          <OrganizerPill key={organizer.id} organizer={organizer} />
        ))}
      </div>
    </section>
  );
}
