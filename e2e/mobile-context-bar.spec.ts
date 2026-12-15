import { test, expect } from "@playwright/test";

/**
 * N08: the mobile context bar wrapped every submenu entry into several rows and
 * pushed the page content down. It is one scrollable row now.
 */
test("the mobile context bar stays one row and keeps every link reachable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design");
  const bar = page.locator(".context-bar");
  await expect(bar).toBeVisible();

  const metrics = await bar.evaluate((node) => {
    const links = node.querySelector<HTMLElement>(".context-bar__links");
    const inner = node.querySelector<HTMLElement>(".context-bar__inner");
    return {
      height: node.getBoundingClientRect().height,
      innerHeight: inner?.getBoundingClientRect().height ?? 0,
      linksScroll: links?.scrollWidth ?? 0,
      linksClient: links?.clientWidth ?? 0,
      overflowX: links ? getComputedStyle(links).overflowX : "",
      entries: links?.querySelectorAll("a").length ?? 0,
    };
  });

  // One 40 px row, not the 80-120 px the wrapped version took.
  expect(metrics.height).toBeLessThan(60);
  expect(metrics.overflowX).toBe("auto");
  expect(metrics.entries).toBeGreaterThan(3);
  expect(metrics.linksScroll).toBeGreaterThan(metrics.linksClient);

  // The active entry is brought into view inside the row, not the page.
  const active = bar.locator('[aria-current="page"]');
  await expect(active).toHaveCount(1);
  const visible = await active.evaluate((node) => {
    const row = node.parentElement!;
    const a = node.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    return a.left >= r.left - 1 && a.right <= r.right + 1;
  });
  expect(visible).toBe(true);
});
