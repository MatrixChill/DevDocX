import { expect, test } from "@playwright/test";

test.describe("0.30 ecosystem", () => {
  test("SDK library filters by language without losing the URL state", async ({ page }) => {
    await page.goto("/sdks");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("OpenAI Node")).toBeVisible();
    await page.getByRole("link", { name: "Python", exact: true }).first().click();
    await expect(page).toHaveURL(/lang=python/);
    await expect(page.getByText("OpenAI Python")).toBeVisible();
    await expect(page.getByText("OpenAI Node")).toHaveCount(0);
  });

  test("services page exposes official pricing links and free-plan filtering", async ({ page }) => {
    await page.goto("/services");
    await expect(page.getByText("Vercel").first()).toBeVisible();
    const link = page.getByRole("link", { name: /Preços e limites|Pricing and limits/ }).first();
    await expect(link).toHaveAttribute("href", /^https:\/\//);
    await page.getByRole("link", { name: /Auto-alojável|Self-hostable/ }).first().click();
    await expect(page).toHaveURL(/self=1/);
  });

  test("an idea page links to real resources and imports into the workspace", async ({ page }) => {
    await page.goto("/ideas/weather-dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Open-Meteo" }).first()).toBeVisible();
    await expect(page.getByText(/não é uma aplicação a correr|not a running application/i)).toBeVisible();
    await page.getByRole("button", { name: /Criar no Workspace|Create in Workspace/ }).click();
    await expect(page).toHaveURL(/\/workspace/);
    await expect(page.getByText(/Dashboard meteorológico|Weather dashboard/).first()).toBeVisible();
  });

  test("3D gallery groups entries and opens a real item page", async ({ page }) => {
    await page.goto("/library/3d");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const cards = page.locator(".library-card");
    await expect(cards.first()).toBeVisible();
    const count = await cards.count();
    expect(count).toBeGreaterThan(3);
    await page.locator(".library-card a").first().click();
    await expect(page).toHaveURL(/\/library\/item\//);
  });

  test("playground lists the new endpoints and rejects an invalid value before sending", async ({ page }) => {
    await page.goto("/apis/playground");
    const select = page.getByLabel(/Endpoint aprovado|Approved endpoint/);
    await expect(select.locator("option", { hasText: "Wikipedia" })).toHaveCount(1);
    await expect(select.locator("option", { hasText: "Open Library" })).toHaveCount(1);
    await select.selectOption("openlibrary-search");
    const term = page.getByLabel(/Termo de pesquisa|Search term/).first();
    await term.fill("a");
    await page.getByRole("button", { name: /Enviar pedido|Send request/ }).click();
    await expect(page.getByText(/inválid|invalid/i).first()).toBeVisible();
  });
});
