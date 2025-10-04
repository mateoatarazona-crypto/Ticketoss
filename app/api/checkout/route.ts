import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { Prisma } from "@prisma/client";

import { prisma } from "@/lib/db";
import { requireStripe } from "@/lib/stripe";

const bodySchema = z.object({
  eventId: z.string().min(1),
  ticketTypeId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
  successUrl: z.string().url().optional(),
  cancelUrl: z.string().url().optional(),
});

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { eventId, ticketTypeId, quantity, successUrl, cancelUrl } = parsed.data;

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      ticketTypes: true,
      organizer: true,
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  const ticketType = event.ticketTypes.find((ticket) => ticket.id === ticketTypeId);
  if (!ticketType) {
    return NextResponse.json({ error: "Ticket type not found" }, { status: 404 });
  }

  const stripe = requireStripe();

  const origin =
    successUrl?.split("/").slice(0, 3).join("/") ??
    request.headers.get("origin") ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000";

  const total = Number(ticketType.price) * quantity;
  const totalDecimal = new Prisma.Decimal(total);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    success_url:
      successUrl ?? `${origin}/event/${event.slug}?checkout=success`,
    cancel_url:
      cancelUrl ?? `${origin}/event/${event.slug}?checkout=cancelled`,
    customer_email: request.headers.get("x-user-email") ?? undefined,
    allow_promotion_codes: true,
    metadata: {
      eventId,
      ticketTypeId,
      quantity: String(quantity),
    },
    line_items: [
      {
        quantity,
        price_data: {
          currency: ticketType.currency,
          unit_amount: Math.round(Number(ticketType.price) * 100),
          product_data: {
            name: `${event.title} — ${ticketType.name}`,
            description: event.organizer.name,
            images: event.coverUrl ? [event.coverUrl] : undefined,
          },
        },
      },
    ],
  });

  await prisma.order.create({
    data: {
      eventId: event.id,
      stripeSessionId: session.id,
      status: "PENDING",
      total: totalDecimal,
      currency: ticketType.currency,
    },
  });

  return NextResponse.json({ url: session.url });
}
