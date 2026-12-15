import { test, expect, type Page } from "@playwright/test";

async function skipOnboarding(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* storage may be blocked */
    }
  });
}

test.describe("skills curation", () => {
  test("shows curated sections and separates popularity from editorial picks", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/skills");
    await expect(page.locator("h1")).toContainText(/Poucas skills/i);
    await expect(page.getByRole("heading", { name: "Mais populares" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Recomendadas pelo DevDocX" })).toBeVisible();
    await expect(page.locator("#s-populares article").first()).toBeVisible();
    expect(await page.locator("#s-populares article").count()).toBeGreaterThanOrEqual(10);
    await expect(page.getByText(/popularidade medida/i).first()).toBeVisible();
  });

  test("filters the full catalogue by scope and search", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/skills?scope=selection");
    await expect(page.getByText(/39 entradas · a mostrar 39/)).toBeVisible();

    await page.goto("/skills?q=impeccable");
    await expect(page.locator('a[href="/resources/impeccable"]').first()).toBeVisible();
    await expect(page.getByText(/1 entrada · a mostrar 1/)).toBeVisible();
  });

  test("opens a skill page with its curation evidence", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/resources/find-skills-vercel");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Find Skills");
    await expect(page.getByText(/Curadoria desta skill/i)).toBeVisible();
    await expect(page.getByText(/instalações/i).first()).toBeVisible();
    await expect(page.getByText(/na seleção/i).first()).toBeVisible();
  });

  test("surfaces the editorial selection beyond skills", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/explore");
    await expect(page.getByRole("heading", { name: /Poucos recursos, cada um com uma razão/i })).toBeVisible();
    expect(await page.locator("#selecao-editorial").locator("xpath=ancestor::section").locator("article").count()).toBeGreaterThanOrEqual(6);

    await page.goto("/prompts");
    await expect(page.getByRole("heading", { name: /Três prompts para começar/i })).toBeVisible();
    await expect(page.locator('a[href="/prompts/mvp-fullstack"]').first()).toBeVisible();
  });
});

test.describe("design explorer", () => {
  test("filters components and opens a documented demo", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/design/components");
    const search = page.getByPlaceholder("Procurar componente ou técnica…");
    await search.fill("spotlight");
    const card = page.locator('a[href^="/design/components/"]').first();
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/Acessibilidade/i).first()).toBeVisible();
  });
});
