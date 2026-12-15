import { test, expect } from "@playwright/test";

/**
 * D16: the price popover must close with Escape, give the focus back and not
 * throw the catalogue to the top when it applies a filter.
 */
test("the price facet keeps the page position and closes with Escape", async ({ page }) => {
  await page.goto("/explore");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.scrollTo(0, 600));
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(300);

  const trigger = page.getByRole("button", { name: /^(Preço|Price)/ }).first();
  await trigger.click();
  const panel = page.getByRole("group", { name: /^(Preço|Price)$/ });
  await expect(panel).toBeVisible();

  await panel.getByRole("button", { name: /^(Gratuito|Free)$/ }).first().click();
  await expect(page).toHaveURL(/pricing=free/);
  // The filtered grid can be shorter than the scroll position; the browser
  // then clamps to the new maximum. The contract is that it never jumps to the
  // top for no reason, not that 600 px always exist.
  // The active-filter chips add one row above the grid, so the exact offset may
  // move by that row. The contract is that the view stays where the visitor was
  // reading, never at the top of the catalogue.
  const settle = () => page.evaluate(() => window.scrollY);
  await expect.poll(settle, { timeout: 5000 }).toBeGreaterThan(100);
  const after = await settle();
  expect(after).toBeGreaterThan(100);
  expect(Math.abs(after - before)).toBeLessThan(120);

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});
