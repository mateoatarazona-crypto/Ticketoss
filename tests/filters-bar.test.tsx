import { act, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

import type { FacetBuckets } from "@/lib/search";

import { FiltersBar } from "@/components/filters-bar";

const replaceMock = vi.fn();
const searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => "/",
  useSearchParams: () => searchParams,
}));

describe("FiltersBar", () => {
  const facets: FacetBuckets = {
    tags: [
      { value: "music", count: 12 },
      { value: "design", count: 4 },
    ],
    cities: [
      { value: "Madrid", count: 6 },
    ],
    months: [],
  };

  beforeEach(() => {
    searchParams.forEach((_, key) => searchParams.delete(key));
    replaceMock.mockReset();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("updates the query string when searching", async () => {
    render(<FiltersBar facets={facets} />);

    const input = screen.getByPlaceholderText(/Search by title/i);
    await act(async () => {
      fireEvent.change(input, { target: { value: "Tech" } });
      vi.advanceTimersByTime(260);
    });

    expect(replaceMock).toHaveBeenLastCalledWith("/?query=Tech", { scroll: false });
  });

  it("clears filters and removes params", () => {
    searchParams.set("query", "Design");
    render(<FiltersBar facets={facets} />);

    const reset = screen.getByRole("button", { name: /reset filters/i });
    fireEvent.click(reset);

    expect(replaceMock).toHaveBeenLastCalledWith("/?", { scroll: false });
  });
});
