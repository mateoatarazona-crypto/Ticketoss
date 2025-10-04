import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getSearchProvider } from "@/lib/search";

export const runtime = "nodejs";

const querySchema = z.object({
  limit: z.coerce.number().int().positive().max(24).optional(),
});

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = querySchema.safeParse(params);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const provider = getSearchProvider();
  const organizers = await provider.listPopularOrganizers(parsed.data.limit ?? 8);

  return NextResponse.json({ items: organizers }, {
    headers: {
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
