import { expect, test } from "@playwright/test";

/**
 * The hub must not carry its own numbers: a target card and the filtered
 * catalogue have to report the same count, because both read `platforms`.
 */
test.describe("systems hub", () => {
  test("a target count equals the catalogue total it links to", async ({ page }) => {
    await page.goto("/systems");
    const card = page.getByRole("link", { name: /Windows/ }).first();
    const label = await card.innerText();
    const declared = Number(label.match(/(\d+)/)?.[1]);
    expect(declared).toBeGreaterThan(0);

    await card.click();
    await expect(page).toHaveURL(/platform=win/);
    const total = Number((await page.locator("p.font-mono").first().innerText()).trim());
    expect(total).toBe(declared);
  });

  test("separates operating systems, the browser platform and run environments", async ({ page }) => {
    await page.goto("/systems");
    for (const heading of ["Sistemas operativos", "Plataformas", "Ambientes de execução"]) {
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("heading", { name: /Como um programa chega a uma máquina/ })).toBeVisible();
  });

  test("the matrix marks only declared cells and never a version", async ({ page }) => {
    await page.goto("/systems");
    const table = page.locator("table");
    await expect(table).toBeVisible();
    await expect(table.locator("tbody tr")).not.toHaveCount(0);
    await expect(table).not.toContainText(/v?\d+\.\d+\.\d+/);
  });
});
