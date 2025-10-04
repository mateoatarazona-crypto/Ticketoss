"use client";

import React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { CalendarIcon, Filter, Search, X } from "lucide-react";
import type { DateRange } from "react-day-picker";

import type { FacetBuckets } from "@/lib/search";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

export type FiltersBarProps = {
  facets: FacetBuckets;
  className?: string;
};

export function FiltersBar({ facets, className }: FiltersBarProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = React.useState(searchParams.get("query") ?? "");
  const [selectedTag, setSelectedTag] = React.useState(searchParams.get("tag") ?? "");
  const [selectedCity, setSelectedCity] = React.useState(searchParams.get("city") ?? "");
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(() => {
    const from = searchParams.get("dateFrom");
    const to = searchParams.get("dateTo");
    if (!from && !to) return undefined;
    return {
      from: from ? new Date(from) : undefined,
      to: to ? new Date(to) : undefined,
    };
  });

  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => {
    setQuery(searchParams.get("query") ?? "");
    setSelectedTag(searchParams.get("tag") ?? "");
    setSelectedCity(searchParams.get("city") ?? "");
    const from = searchParams.get("dateFrom");
    const to = searchParams.get("dateTo");
    setDateRange(
      from || to
        ? {
            from: from ? new Date(from) : undefined,
            to: to ? new Date(to) : undefined,
          }
        : undefined
    );
  }, [searchParams]);

  const updateQueryString = React.useCallback(
    (next: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(next).forEach(([key, value]) => {
        if (value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      });
    },
    [pathname, router, searchParams, startTransition]
  );

  React.useEffect(() => {
    const timeout = setTimeout(() => {
      updateQueryString({ query: query || undefined, page: undefined });
    }, 250);

    return () => clearTimeout(timeout);
  }, [query, updateQueryString]);

  const handleTagChange = (value: string) => {
    setSelectedTag(value);
    updateQueryString({ tag: value || undefined, page: undefined });
  };

  const handleCityChange = (value: string) => {
    setSelectedCity(value);
    updateQueryString({ city: value || undefined, page: undefined });
  };

  const handleDateRangeChange = (range?: DateRange) => {
    setDateRange(range);
    updateQueryString({
      dateFrom: range?.from ? range.from.toISOString() : undefined,
      dateTo: range?.to ? range.to.toISOString() : undefined,
      page: undefined,
    });
  };

  const clearFilters = () => {
    setQuery("");
    setSelectedTag("");
    setSelectedCity("");
    setDateRange(undefined);
    updateQueryString({ query: undefined, tag: undefined, city: undefined, dateFrom: undefined, dateTo: undefined, page: undefined });
  };

  return (
    <div
      className={cn(
        "grid gap-4 rounded-3xl border border-border/70 bg-card/90 p-4 shadow-sm backdrop-blur lg:grid-cols-[1.4fr,1fr,1fr,auto] lg:items-end",
        className
      )}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="search" className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
          <Filter className="size-3" aria-hidden="true" /> Discover events
        </Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title, organizer, or city"
            className="pl-9"
          />
        </div>
      </div>
      <FacetSelect
        label="Tag"
        placeholder="All tags"
        items={facets.tags}
        value={selectedTag}
        onValueChange={handleTagChange}
        emptyLabel="No tags yet"
      />
      <FacetSelect
        label="City"
        placeholder="All cities"
        items={facets.cities}
        value={selectedCity}
        onValueChange={handleCityChange}
        emptyLabel="No cities"
      />
      <DateRangePicker
        value={dateRange}
        onChange={handleDateRangeChange}
      />
      <Separator className="lg:hidden" />
      <div className="flex items-center gap-3 lg:col-span-4">
        <ActiveFiltersSummary
          query={query}
          tag={selectedTag}
          city={selectedCity}
          dateRange={dateRange}
        />
        <Button variant="ghost" size="sm" onClick={clearFilters} disabled={isPending}>
          <X className="mr-2 size-3.5" aria-hidden="true" /> Reset filters
        </Button>
      </div>
    </div>
  );
}

type FacetSelectProps = {
  label: string;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  items: { value: string; count: number }[];
  emptyLabel: string;
};

function FacetSelect({
  label,
  placeholder,
  value,
  onValueChange,
  items,
  emptyLabel,
}: FacetSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={cn("justify-between", value && "text-foreground")}
          >
            <span className="truncate text-sm">
              {value ? formatFacetValue(value) : placeholder}
            </span>
            <Filter className="ml-2 size-3" aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[220px] p-0">
          <Command>
            <CommandInput placeholder={`Search ${label.toLowerCase()}...`} />
            <CommandList>
              <CommandEmpty>{emptyLabel}</CommandEmpty>
              <CommandGroup>
                <CommandItem
                  key="__all__"
                  value=""
                  onSelect={() => onValueChange("")}
                >
                  <span>All</span>
                </CommandItem>
                {items.map((item) => (
                  <CommandItem
                    key={item.value}
                    value={item.value}
                    onSelect={() => onValueChange(item.value)}
                  >
                    <span className="flex-1 truncate">{formatFacetValue(item.value)}</span>
                    <Badge variant="outline">{item.count}</Badge>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}

type DateRangePickerProps = {
  value?: DateRange;
  onChange: (range?: DateRange) => void;
};

function DateRangePicker({ value, onChange }: DateRangePickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">
        Date
      </Label>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className="justify-between"
          >
            {value?.from ? (
              <span className="flex flex-col items-start text-sm">
                <span>{format(value.from, "MMM d, yyyy")}</span>
                {value?.to && <span className="text-xs text-muted-foreground">to {format(value.to, "MMM d, yyyy")}</span>}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">Any date</span>
            )}
            <CalendarIcon className="ml-2 size-3.5" aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto bg-popover p-3" align="start">
          <Calendar
            mode="range"
            initialFocus
            selected={value}
            numberOfMonths={2}
            onSelect={(range) => onChange(range)}
          />
          <div className="mt-3 flex items-center justify-between">
            <Button size="sm" variant="ghost" onClick={() => onChange(undefined)}>
              Clear
            </Button>
            <Badge variant="secondary" className="bg-muted/70">
              {value?.from && value?.to
                ? `${format(value.from, "MMM d")} – ${format(value.to, "MMM d")}`
                : "Flexible"}
            </Badge>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

type ActiveFiltersSummaryProps = {
  query: string;
  tag: string;
  city: string;
  dateRange?: DateRange;
};

function ActiveFiltersSummary({ query, tag, city, dateRange }: ActiveFiltersSummaryProps) {
  const chips = [
    query && { label: `“${query}”`, key: "query" },
    tag && { label: `Tag: ${formatFacetValue(tag)}`, key: "tag" },
    city && { label: `City: ${formatFacetValue(city)}`, key: "city" },
    dateRange?.from && {
      label: `Dates: ${format(dateRange.from, "MMM d")} ${dateRange?.to ? `→ ${format(dateRange.to, "MMM d")}` : ""}`,
      key: "date",
    },
  ].filter(Boolean) as { label: string; key: string }[];

  if (chips.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        Showing popular events. Apply filters to refine results.
      </p>
    );
  }

  return (
    <ScrollArea className="max-w-full">
      <div className="flex items-center gap-2 text-xs">
        {chips.map((chip) => (
          <Badge key={chip.key} variant="outline" className="gap-1">
            {chip.label}
          </Badge>
        ))}
      </div>
    </ScrollArea>
  );
}

function formatFacetValue(value: string) {
  return value.replace(/[-_]/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}
