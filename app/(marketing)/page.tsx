import { Suspense } from "react";

import { getSearchProvider } from "@/lib/search";

import { FiltersBar } from "@/components/filters-bar";

import { EventsGrid } from "./_components/events-grid";
import { HeroCarousel } from "./_components/hero-carousel";
import { PopularOrganizers } from "./_components/popular-organizers";
import { SiteFooter } from "./_components/footer";

export const metadata = {
  alternates: {
    canonical: "/",
    languages: {
      en: "/en",
      es: "/es",
    },
  },
};

type PageSearchParams = Promise<Record<string, string | string[] | undefined>>;

type PageProps = {
  searchParams: PageSearchParams;
};

export default async function MarketingHome({ searchParams }: PageProps) {
  const params = await searchParams;

  const query = readParam(params.query);
  const city = readParam(params.city);
  const tag = readParam(params.tag);
  const dateFrom = readParam(params.dateFrom);
  const dateTo = readParam(params.dateTo);
  const page = parsePositiveInt(readParam(params.page)) ?? 1;
  const pageSize = parsePositiveInt(readParam(params.pageSize)) ?? 12;

  const provider = getSearchProvider();

  const [featured, searchResult, popularOrganizers] = await Promise.all([
    provider.findFeatured(5),
    provider.searchEvents({
      query,
      city,
      tag,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      page,
      pageSize,
    }),
    provider.listPopularOrganizers(6),
  ]);

  const filters = { query, city, tag, dateFrom, dateTo } satisfies Record<string, string | undefined>;

  return (
    <main id="main-content" className="px-4 pb-16 pt-10 sm:px-6 lg:px-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-16">
        <HeroCarousel events={featured} />
        <section className="space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Discover
          </p>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Search and filter experiences tailored to you
          </h2>
        </div>
        <FiltersBar facets={searchResult.facets} />
        <Suspense fallback={<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-[360px] animate-pulse rounded-3xl bg-muted/60" />
          ))}
        </div>}>
          <EventsGrid
            initialEvents={searchResult.items}
            total={searchResult.total}
            page={searchResult.page}
            pageSize={searchResult.pageSize}
            filters={filters}
          />
        </Suspense>
      </section>
        <PopularOrganizers organizers={popularOrganizers} />
        <SiteFooter />
      </div>
    </main>
  );
}

function readParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value ?? undefined;
}

function parsePositiveInt(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}
