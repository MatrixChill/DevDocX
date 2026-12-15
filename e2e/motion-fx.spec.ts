import { test, expect } from "@playwright/test";

// The suite runs with reduced motion by default; these layers only exist when
// motion is allowed, so this file opts back in and the last test emulates it again.
test.use({ reducedMotion: "no-preference" });

test.describe("pointer motion", () => {
  test("a card takes a cursor reflection", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const card = page.locator(".home-bento [data-pointer-card]").first();
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    // The handler is live only after hydration; move again on every poll.
    await expect
      .poll(async () => {
        await page.mouse.move(box.x + 24, box.y + 24);
        return card.evaluate((node) => (node as HTMLElement).style.getPropertyValue("--px"));
      }, { timeout: 10_000 })
      .not.toBe("");
    await expect.poll(() => card.evaluate((node) => getComputedStyle(node, "::after").opacity)).toBe("1");
  });

  test("the hero title carries a spotlight", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const spot = page.locator(".cursor-spot").first();
    const box = (await spot.boundingBox())!;
    await expect
      .poll(async () => {
        await page.mouse.move(box.x + Math.min(120, box.width / 2), box.y + 18);
        return spot.evaluate((node) => (node as HTMLElement).style.getPropertyValue("--px"));
      }, { timeout: 10_000 })
      .not.toBe("");
    await expect.poll(() => page.locator(".cursor-spot__glow").first().evaluate((node) => getComputedStyle(node).opacity)).toBe("1");
  });

  test("the mixer link pulls toward the pointer", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const magnetic = page.locator(".magnetic").first();
    await magnetic.scrollIntoViewIfNeeded();
    const box = (await magnetic.boundingBox())!;
    await expect
      .poll(async () => {
        await page.mouse.move(box.x + 4, box.y + 4);
        return magnetic.evaluate((node) => (node as HTMLElement).style.transform);
      }, { timeout: 10_000 })
      .toContain("translate3d");
  });

  test("reduced motion leaves every pointer layer inert", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await expect(page.locator(".cursor-spot")).toHaveAttribute("data-live", "false");
    await expect(page.locator(".pointer-cards")).toHaveAttribute("data-live", "false");
    const card = page.locator(".home-bento [data-pointer-card]").first();
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    await page.mouse.move(box.x + 24, box.y + 24);
    await page.waitForTimeout(150);
    await expect.poll(() => card.evaluate((node) => (node as HTMLElement).style.getPropertyValue("--px"))).toBe("");
  });
});
