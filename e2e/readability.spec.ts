import { expect, test } from "@playwright/test";

/**
 * Two layout defects found by inspecting the built app at 390 px: a heading
 * that could start a line with a comma, and a control list that pushed the
 * rest of the page several screens down.
 */
test.describe("mobile readability", () => {
  test("the assistant headline keeps the comma with its word", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto("/assistant");
    const words = await page.locator("h1 .reveal-word").allInnerTexts();
    expect(words.join(" ")).toContain("catálogo,");
    for (const word of words) {
      expect(word, `word starting with punctuation: ${word}`).not.toMatch(/^[,.;:!?…]/);
    }
  });

  test("the footer text stays above the fixed mobile bar", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(300);
    const navTop = await page.locator(".mobile-nav").evaluate((element) => element.getBoundingClientRect().top);
    const lastLine = await page
      .locator("footer .font-mono")
      .last()
      .evaluate((element) => element.getBoundingClientRect().bottom);
    expect(lastLine).toBeLessThan(navTop - 1);
  });

  test("the video presets scroll sideways instead of stacking to the footer", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto("/video");
    const list = page.locator(".video-lab__presets");
    await expect(list).toBeVisible();
    const metrics = await list.evaluate((element) => ({
      overflowX: getComputedStyle(element).overflowX,
      scrollWidth: element.scrollWidth,
      clientWidth: element.clientWidth,
    }));
    expect(metrics.overflowX).toBe("auto");
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth * 2);
  });
});
