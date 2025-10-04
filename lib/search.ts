import { cache } from "react";
import { EventStatus, type Prisma, type PrismaClient } from "@prisma/client";

import { prisma } from "@/lib/db";

export type EventFilters = {
  query?: string;
  dateFrom?: Date;
  dateTo?: Date;
  city?: string;
  tag?: string;
  status?: EventStatus[];
  page?: number;
  pageSize?: number;
};

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};

export type EventPreview = {
  id: string;
  slug: string;
  title: string;
  description: string;
  coverUrl: string | null;
  priceMin: number | null;
  priceMax: number | null;
  currency: string | null;
  startAt: string;
  endAt: string;
  status: EventStatus;
  featured: boolean;
  tags: string[];
  organizer: {
    id: string;
    name: string;
    slug: string;
    avatarUrl: string | null;
  };
  venue: {
    id: string | null;
    name: string | null;
    city: string | null;
    country: string | null;
  };
};

export type FacetBuckets = {
  tags: { value: string; count: number }[];
  cities: { value: string; count: number }[];
  months: { value: string; count: number }[];
};

export type SearchResponse = PaginatedResult<EventPreview> & {
  facets: FacetBuckets;
};

export type OrganizerPreview = {
  id: string;
  name: string;
  slug: string;
  avatarUrl: string | null;
  tagline: string | null;
  followers: number;
  events: number;
};

export interface SearchProvider {
  searchEvents(filters: EventFilters): Promise<SearchResponse>;
  findFeatured(limit: number): Promise<EventPreview[]>;
  listPopularOrganizers(limit: number): Promise<OrganizerPreview[]>;
}

export class PrismaSearchProvider implements SearchProvider {
  constructor(private readonly db: PrismaClient) {}

  async searchEvents(filters: EventFilters): Promise<SearchResponse> {
    const page = Math.max(filters.page ?? 1, 1);
    const pageSize = Math.min(Math.max(filters.pageSize ?? 12, 1), 48);
    const skip = (page - 1) * pageSize;

    const where: Prisma.EventWhereInput = {
      status: {
        in: filters.status ?? [EventStatus.PUBLISHED],
      },
      ...(filters.query
        ? {
            OR: [
              { title: { contains: filters.query, mode: "insensitive" } },
              { description: { contains: filters.query, mode: "insensitive" } },
              {
                organizer: {
                  name: { contains: filters.query, mode: "insensitive" },
                },
              },
            ],
          }
        : {}),
      ...(filters.tag ? { tags: { has: filters.tag } } : {}),
      ...(filters.dateFrom
        ? {
            startAt: {
              gte: filters.dateFrom,
            },
          }
        : {}),
      ...(filters.dateTo
        ? {
            endAt: {
              lte: filters.dateTo,
            },
          }
        : {}),
      ...(filters.city
        ? {
            venue: {
              city: {
                equals: filters.city,
                mode: "insensitive",
              },
            },
          }
        : {}),
    };

    const [total, events] = await this.db.$transaction([
      this.db.event.count({ where }),
      this.db.event.findMany({
        where,
        orderBy: [
          { featured: "desc" },
          { heroPriority: "desc" },
          { startAt: "asc" },
        ],
        include: {
          organizer: true,
          venue: true,
        },
        skip,
        take: pageSize,
      }),
    ]);

    const facets = await this.getFacets(where);

    return {
      items: events.map(serializeEvent),
      total,
      page,
      pageSize,
      hasMore: skip + events.length < total,
      facets,
    };
  }

  async findFeatured(limit: number): Promise<EventPreview[]> {
    const events = await this.db.event.findMany({
      where: {
        status: EventStatus.PUBLISHED,
        featured: true,
      },
      orderBy: [
        { heroPriority: "desc" },
        { startAt: "asc" },
      ],
      take: limit,
      include: {
        organizer: true,
        venue: true,
      },
    });

    return events.map(serializeEvent);
  }

  async listPopularOrganizers(limit: number): Promise<OrganizerPreview[]> {
    const rows = await this.db.organizer.findMany({
      take: limit,
      orderBy: [
        { followers: "desc" },
        { events: { _count: "desc" } },
        { createdAt: "asc" },
      ],
      include: {
        _count: {
          select: { events: true },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      avatarUrl: row.avatarUrl,
      tagline: row.tagline,
      followers: row.followers,
      events: row._count.events,
    }));
  }

  private async getFacets(where: Prisma.EventWhereInput): Promise<FacetBuckets> {
    const rows = await this.db.event.findMany({
      where,
      select: {
        tags: true,
        startAt: true,
        venue: {
          select: {
            city: true,
          },
        },
      },
      take: 500,
    });

    const tagMap = new Map<string, number>();
    const cityMap = new Map<string, number>();
    const monthMap = new Map<string, number>();

    rows.forEach((row) => {
      row.tags.forEach((tag) => {
        const key = tag.toLowerCase();
        tagMap.set(key, (tagMap.get(key) ?? 0) + 1);
      });

      if (row.venue?.city) {
        const cityKey = row.venue.city;
        cityMap.set(cityKey, (cityMap.get(cityKey) ?? 0) + 1);
      }

      const monthKey = row.startAt.toISOString().slice(0, 7);
      monthMap.set(monthKey, (monthMap.get(monthKey) ?? 0) + 1);
    });

    const toBucket = (map: Map<string, number>) =>
      Array.from(map.entries())
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 12);

    const months = Array.from(monthMap.entries())
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => (a.value < b.value ? -1 : 1))
      .slice(0, 12);

    return {
      tags: toBucket(tagMap),
      cities: toBucket(cityMap),
      months,
    };
  }
}

function serializeEvent(
  event: Prisma.EventGetPayload<{ include: { organizer: true; venue: true } }>
): EventPreview {
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.excerpt ?? event.description,
    coverUrl: event.coverUrl ?? null,
    priceMin: event.priceMin ? Number(event.priceMin) : null,
    priceMax: event.priceMax ? Number(event.priceMax) : null,
    currency: event.currency ?? null,
    startAt: event.startAt.toISOString(),
    endAt: event.endAt.toISOString(),
    status: event.status,
    featured: event.featured,
    tags: event.tags,
    organizer: {
      id: event.organizer.id,
      name: event.organizer.name,
      slug: event.organizer.slug,
      avatarUrl: event.organizer.avatarUrl,
    },
    venue: {
      id: event.venue?.id ?? null,
      name: event.venue?.name ?? null,
      city: event.venue?.city ?? null,
      country: event.venue?.country ?? null,
    },
  };
}

let provider: SearchProvider | null = null;

export const getSearchProvider = cache((): SearchProvider => {
  if (provider) return provider;
  provider = new PrismaSearchProvider(prisma);
  return provider;
});

export function setSearchProvider(next: SearchProvider) {
  provider = next;
}
