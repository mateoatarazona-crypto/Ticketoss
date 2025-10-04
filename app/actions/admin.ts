"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { z } from "zod";
import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";
import { slugify } from "@/lib/slugify";

const organizerInput = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  avatarUrl: z.string().url().optional(),
  tagline: z.string().nullish(),
  website: z.string().url().optional(),
  social: z.record(z.string(), z.string()).optional(),
});

export async function saveOrganizer(input: unknown) {
  const data = organizerInput.parse(input);
  const slug = slugify(data.name);

  const organizer = data.id
    ? await prisma.organizer.update({
        where: { id: data.id },
        data: {
          name: data.name,
          slug,
          avatarUrl: data.avatarUrl,
          tagline: data.tagline ?? null,
          website: data.website,
          ...(data.social !== undefined
            ? { social: data.social as Prisma.InputJsonValue }
            : {}),
        },
      })
    : await prisma.organizer.create({
        data: {
          name: data.name,
          slug,
          avatarUrl: data.avatarUrl,
          tagline: data.tagline ?? undefined,
          website: data.website,
          social: data.social ? (data.social as Prisma.InputJsonValue) : undefined,
        },
      });

  revalidateTag("organizers");
  return organizer;
}

const eventInput = z.object({
  id: z.string().optional(),
  title: z.string().min(4),
  description: z.string().min(20),
  excerpt: z.string().optional(),
  coverUrl: z.string().url().optional(),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  organizerId: z.string().min(1),
  venueId: z.string().optional(),
  tags: z.array(z.string()).default([]),
  priceMin: z.coerce.number().optional(),
  priceMax: z.coerce.number().optional(),
  currency: z.string().min(3).max(3).default("EUR"),
  featured: z.boolean().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ENDED"]).default("PUBLISHED"),
});

export async function saveEvent(input: unknown) {
  const data = eventInput.parse(input);
  const slug = slugify(data.title);

  const event = data.id
    ? await prisma.event.update({
        where: { id: data.id },
        data: {
          title: data.title,
          slug,
          description: data.description,
          excerpt: data.excerpt,
          coverUrl: data.coverUrl,
          startAt: data.startAt,
          endAt: data.endAt,
          organizerId: data.organizerId,
          venueId: data.venueId,
          tags: data.tags,
          priceMin: data.priceMin != null ? new Prisma.Decimal(data.priceMin) : null,
          priceMax: data.priceMax != null ? new Prisma.Decimal(data.priceMax) : null,
          currency: data.currency,
          featured: data.featured ?? false,
          status: data.status,
        },
        include: { organizer: true, venue: true },
      })
    : await prisma.event.create({
        data: {
          title: data.title,
          slug,
          description: data.description,
          excerpt: data.excerpt,
          coverUrl: data.coverUrl,
          startAt: data.startAt,
          endAt: data.endAt,
          organizerId: data.organizerId,
          venueId: data.venueId,
          tags: data.tags,
          priceMin: data.priceMin != null ? new Prisma.Decimal(data.priceMin) : null,
          priceMax: data.priceMax != null ? new Prisma.Decimal(data.priceMax) : null,
          currency: data.currency,
          featured: data.featured ?? false,
          status: data.status,
        },
        include: { organizer: true, venue: true },
      });

  revalidateTag("events");
  revalidateTag("events:featured");
  return event;
}

const updateStatusInput = z.object({
  eventId: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED", "ENDED"]),
});

export async function updateEventStatus(input: unknown) {
  const data = updateStatusInput.parse(input);

  const event = await prisma.event.update({
    where: { id: data.eventId },
    data: { status: data.status },
  });

  revalidateTag("events");
  return event;
}

const ticketTypeInput = z.object({
  id: z.string().optional(),
  eventId: z.string().min(1),
  name: z.string().min(2),
  price: z.coerce.number().positive(),
  currency: z.string().min(3).max(3).default("EUR"),
  quantityTotal: z.coerce.number().int().positive(),
});

export async function saveTicketType(input: unknown) {
  const data = ticketTypeInput.parse(input);

  const ticket = data.id
    ? await prisma.ticketType.update({
        where: { id: data.id },
        data: {
          name: data.name,
          price: data.price,
          currency: data.currency,
          quantityTotal: data.quantityTotal,
        },
      })
    : await prisma.ticketType.create({
        data: {
          eventId: data.eventId,
          name: data.name,
          price: data.price,
          currency: data.currency,
          quantityTotal: data.quantityTotal,
        },
      });

  revalidateTag("events");
  return ticket;
}

const deleteEventInput = z.object({ eventId: z.string().min(1) });

export async function deleteEvent(input: unknown) {
  const { eventId } = deleteEventInput.parse(input);

  await prisma.event.delete({ where: { id: eventId } });
  revalidateTag("events");
}

const eventFormSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(4),
  description: z.string().min(20),
  excerpt: z.string().optional(),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  organizerId: z.string().min(1),
  venueId: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ENDED"]).default("PUBLISHED"),
  coverUrl: z.string().url().optional(),
  tags: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : []
    ),
  priceMin: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : undefined))
    .pipe(z.number().nonnegative().optional()),
  priceMax: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : undefined))
    .pipe(z.number().nonnegative().optional()),
  currency: z.string().optional(),
});

export async function saveEventAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  try {
    const parsed = eventFormSchema.parse(raw);

    const event = await saveEvent({
      ...parsed,
      coverUrl: parsed.coverUrl,
      featured: parsed.status === "PUBLISHED" && parsed.coverUrl ? true : undefined,
      priceMin: parsed.priceMin,
      priceMax: parsed.priceMax,
      currency: parsed.currency ?? "EUR",
      tags: parsed.tags,
    });

    revalidatePath("/admin/events");
    revalidatePath(`/admin/events/${event.id}`);
    const redirectTo = `/admin/events/${event.id}`;
    return { ok: true, message: "Evento guardado", redirectTo };
  } catch (error) {
    const message =
      error instanceof z.ZodError
        ? error.issues.map((issue) => issue.message).join(" · ")
        : error instanceof Error
          ? error.message
          : "Error guardando evento";
    return { ok: false, message };
  }
}

export async function deleteEventAction(eventId: string) {
  try {
    await deleteEvent({ eventId });
    revalidatePath("/admin/events");
    return { ok: true, message: "Evento eliminado", redirectTo: "/admin/events" };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "No se pudo eliminar el evento",
    };
  }
}
