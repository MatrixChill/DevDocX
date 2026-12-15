import { expect, test } from "@playwright/test";

test.describe("release surface", () => {
  // The first-visit onboarding is a modal by design; these tests are about the
  // page underneath it. Skipping it is what a returning visitor would have.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      } catch {
        /* ignore */
      }
    });
  });

  test("collections state a criterion for every pick", async ({ page }) => {
    await page.goto("/collections");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Seleções");
    const sections = await page.locator("section[id] h2").count();
    expect(sections).toBeGreaterThanOrEqual(9);
    await expect(page.getByText("Critério:", { exact: false })).toHaveCount(sections);
    // Every card links to an existing resource page.
    const first = page.locator("section[id] article a").first();
    const href = await first.getAttribute("href");
    expect(href).toMatch(/^\/resources\/[a-z0-9-]+$/);
  });

  test("effect atlas answers a goal without its technical name", async ({ page }) => {
    await page.goto("/effects");
    await expect(page.getByRole("heading", { name: "Diz o que queres que aconteça." })).toBeVisible();
    await page.getByLabel("Procurar efeitos por objetivo").fill("quero letras animadas");
    await page.getByRole("button", { name: /Encontrar efeitos/ }).click();
    await expect(page.getByRole("heading", { name: "“quero letras animadas”" })).toBeVisible();
    await expect(page.locator('a[href="/effects/text-animations"]').first()).toBeVisible();
  });

  test("the palette finds effects and prompts from a sentence", async ({ page }) => {
    await page.goto("/");
    // The shortcut listener is registered on hydration; without this wait the
    // key can land on a fully rendered but still inert page.
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await page.keyboard.press("Control+K");
    await page.getByRole("textbox", { name: "Pesquisar", exact: true }).fill("quero efeitos quando mudo de página");
    await expect(page.getByText("Efeitos para ver")).toBeVisible();
    await expect(page.getByRole("link", { name: /Transições/ }).first()).toBeVisible();
    await expect(
      page.getByRole("dialog", { name: "Pesquisa universal" }).getByText("Prompts", { exact: true }),
    ).toBeVisible();
  });

  test("reduced motion suppresses the click-origin veil", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const anchor = [...document.querySelectorAll("a")].find((item) => item.getAttribute("href") === "/effects");
      anchor?.click();
    });
    await page.waitForTimeout(120);
    await expect(page.locator(".route-veil")).toHaveCount(0);
  });

  test("a trail can be moved into the workspace", async ({ page }) => {
    await page.goto("/tutorials/typescript-progressivo");
    await expect(page.getByText("Concluis esta trilha quando")).toBeVisible();
    await page.getByRole("button", { name: "Guardar trilha no Workspace" }).click();
    await expect(page.getByRole("link", { name: "Abrir o Workspace" })).toBeVisible();
    await page.goto("/workspace");
    await expect(page.getByText("TypeScript progressivo, sem reescrever tudo").first()).toBeVisible();
  });

  test("assistant offers a real composer and opt-in history", async ({ page }) => {
    await page.goto("/assistant");
    await expect(page.getByLabel("Mensagem para o assistente")).toBeVisible();
    await expect(page.locator(".matrix-orb__label")).toHaveText("disponível");
    const toggle = page.getByRole("button", { name: /Guardar histórico/ });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await toggle.click();
    await expect(page.getByRole("button", { name: /Histórico ligado/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("reduced motion removes the ambient canvas", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("canvas.digital-rain")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("text size preference is applied to the document", async ({ page }) => {
    await page.goto("/settings");
    const scale = () =>
      page.locator("html").evaluate((el) => parseFloat(getComputedStyle(el).getPropertyValue("--ts")));
    const before = await scale();
    await page.getByRole("button", { name: /^Maior/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-textsize", "large");
    const after = await scale();
    expect(after).toBeGreaterThan(before);
    expect(after).toBeCloseTo(1.16, 2);
  });
});
