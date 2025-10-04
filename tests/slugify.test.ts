import { describe, expect, it } from "vitest";

import { slugify } from "@/lib/slugify";

describe("slugify", () => {
  it("normalises unicode characters", () => {
    expect(slugify("Fácil Música")).toBe("facil-musica");
  });

  it("removes punctuation", () => {
    expect(slugify("Spring Launch!")).toBe("spring-launch");
  });

  it("collapses whitespace", () => {
    expect(slugify("AI    Meetup")).toBe("ai-meetup");
  });
});
