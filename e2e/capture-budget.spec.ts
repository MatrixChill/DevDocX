import { test, expect } from "@playwright/test";

/**
 * `?capture=<id>` exists so the poster script can photograph one live demo.
 * It must never mount more engines than the normal page, or a capture URL would
 * become a way around the graphics budget.
 */
test.describe("capture mode budget", () => {
  test("normal home mounts no showcase engine before hover", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(600);
    await expect(page.locator(".showcase__engine")).toHaveCount(0);
  });

  test("a capture target mounts that card only", async ({ page }) => {
    await page.goto("/?capture=effect-orbs");
    await page.waitForTimeout(700);
    await expect(page.locator(".showcase__poster-frame:not(.showcase__poster-frame--image)")).toHaveCount(1);
    await expect(page.locator(`[data-showcase-card="effect-orbs"] .showcase__poster-frame--image`)).toHaveCount(0);
  });

  test("an unknown capture value mounts nothing", async ({ page }) => {
    await page.goto("/?capture=1");
    await page.waitForTimeout(700);
    await expect(page.locator(".showcase__poster-frame:not(.showcase__poster-frame--image)")).toHaveCount(0);
  });
});
