import { NextResponse, type NextRequest } from "next/server";

import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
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
    return NextResponse.json({ error: "Event not found" }, { status: 404 });
  }

  return NextResponse.json({
    event: {
      ...event,
      priceMin: event.priceMin ? Number(event.priceMin) : null,
      priceMax: event.priceMax ? Number(event.priceMax) : null,
      ticketTypes: event.ticketTypes.map((ticket) => ({
        ...ticket,
        price: Number(ticket.price),
      })),
    },
  });
}
