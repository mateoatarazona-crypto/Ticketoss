import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

test.describe("accessibility", () => {
  test("home page has no critical violations", async ({ page }) => {
    await page.goto("/");
    const axe = new AxeBuilder({ page });
    const results = await axe.analyze();

    const critical = results.violations.filter((violation) => violation.impact === "critical");
    expect(critical, JSON.stringify(critical, null, 2)).toHaveLength(0);
  });
});
