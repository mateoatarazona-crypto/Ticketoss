import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getSearchProvider } from "@/lib/search";

const filtersSchema = z.object({
  query: z.string().min(1).optional(),
  tag: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().max(48).optional(),
});

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = filtersSchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid filters",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const provider = getSearchProvider();

  const { dateFrom, dateTo, page, pageSize, ...rest } = parsed.data;

  const result = await provider.searchEvents({
    ...rest,
    dateFrom,
    dateTo,
    page,
    pageSize,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
