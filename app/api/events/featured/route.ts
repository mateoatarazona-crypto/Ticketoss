import { NextResponse } from "next/server";

import { getSearchProvider } from "@/lib/search";

export const runtime = "nodejs";

export async function GET() {
  const provider = getSearchProvider();
  const events = await provider.findFeatured(6);

  return NextResponse.json({ items: events }, {
    headers: {
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
    },
  });
}
