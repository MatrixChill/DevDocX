import { expect, test, type Page } from "@playwright/test";

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

test.describe("0.36 discovery areas", () => {
  test("feed keeps original links, separates freshness and follows a source locally", async ({ page }) => {
    await page.goto("/feed");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Novidades datadas");
    await expect(page.getByText("Instantâneo lido em 2026-12-10")).toBeVisible();
    const items = page.locator("main ul > li[id]");
    await expect(items).toHaveCount(24);
    await expect(page.getByText("Recente").first()).toBeVisible();
    await expect(page.getByText("Histórico").first()).toBeVisible();
    const firstLink = items.first().getByRole("link").first();
    await expect(firstLink).toHaveAttribute("href", /^https:\/\//);

    const follow = page.getByRole("button", { name: /^\+ seguir$/ }).first();
    await follow.click();
    await expect(page.getByRole("button", { name: /segue/ }).first()).toBeVisible();
    await page.getByRole("checkbox", { name: /Apenas fontes seguidas/ }).check();
    await expect(page.getByText(/1 seguidas/)).toBeVisible();
    await page.reload();
    await expect(page.getByRole("button", { name: /segue/ }).first()).toBeVisible();

    await page.getByRole("button", { name: /^Guardar:/ }).first().click();
    await expect(page.getByRole("button", { name: /^Remover dos guardados:/ }).first()).toBeVisible();
    await noHorizontalOverflow(page);
  });

  test("package explorer filters the ten registries and shows dated versions", async ({ page }) => {
    await page.goto("/packages");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Pacotes reais");
    await expect(page.getByText("61 pacotes")).toBeVisible();
    await expect(page.getByText("Versão verificada").first()).toBeVisible();
    await expect(page.getByText("19.3.1").first()).toBeVisible();
    await page.getByRole("link", { name: "npm", exact: true }).click();
    await expect(page).toHaveURL(/ecosystem=npm/);
    await expect(page.locator("main ul > li[id]").first()).toBeVisible();
    await page.getByLabel(/Pesquisar pacote/).fill("fastapi");
    await page.getByRole("button", { name: "Filtrar" }).click();
    await expect(page.getByRole("heading", { name: "fastapi" })).toBeVisible();
    await expect(page.getByText("0.166.0").first()).toBeVisible();
    await expect(page.getByRole("button", { name: /^Guardar: FastAPI/ })).toBeVisible();
  });

  test("open source hub shows dated stars, licences and honest pending previews", async ({ page }) => {
    await page.goto("/open-source");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Projetos para ler");
    await expect(page.getByText("30 projetos")).toBeVisible();
    await expect(page.getByText(/estrelas em 2026-12-10/).first()).toBeVisible();
    await expect(page.getByText("Preview pendente").first()).toBeVisible();
    await expect(page.getByText(/cartões de repositórios de terceiros não são redistribuídos/).first()).toBeVisible();
    await expect(page.getByRole("img", { name: /cartão oficial do repositório/ })).toHaveCount(0);
    await page.getByRole("link", { name: "Rust", exact: true }).click();
    await expect(page).toHaveURL(/language=Rust/);
  });

  test("challenges distinguish permanent platforms from event calendars", async ({ page }) => {
    await page.goto("/challenges");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Pratica hoje");
    await expect(page.getByText("12 plataformas")).toBeVisible();
    await expect(page.getByText("Sempre disponível").first()).toBeVisible();
    await expect(page.getByText(/Uma competição de 2025 não aparece/)).toBeVisible();
    await page.getByRole("link", { name: "Eventos", exact: true }).click();
    await expect(page).toHaveURL(/mode=events/);
    await expect(page.getByRole("heading", { name: /Devpost/ })).toBeVisible();
  });

  test("career hub states that it lists no offers or salaries", async ({ page }) => {
    await page.goto("/career");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Carreira com prática");
    await expect(page.getByText("15 recursos")).toBeVisible();
    await expect(page.getByText(/não lista ofertas de emprego nem salários/)).toBeVisible();
    await page.getByRole("link", { name: "Primeiro emprego", exact: true }).click();
    await expect(page).toHaveURL(/audience=iniciante/);
  });

  test("documentation hub filters official references by level and purpose", async ({ page }) => {
    await page.goto("/documentation");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("A documentação certa");
    await expect(page.getByText("91 referências")).toBeVisible();
    await page.getByLabel("Nível").selectOption("iniciante");
    await page.locator('form[action="/documentation"] button[type="submit"]').click();
    await expect(page).toHaveURL(/level=iniciante/);
    await expect(page.locator("main ul > li[id]").first()).toBeVisible();
    await page.goto("/documentation?q=three");
    await expect(page.getByRole("heading", { name: /Three\.js/i }).first()).toBeVisible();
  });

  test("environment builder returns a real stack, files and a checklist without installing", async ({ page }) => {
    await page.goto("/environment");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("ambiente coerente");
    await page.getByLabel("Tipo de projeto").selectOption("web");
    await page.getByLabel("Linguagem").selectOption("typescript");
    await page.getByLabel("Framework").selectOption("next");
    await page.getByRole("button", { name: "Gerar ambiente" }).click();
    await expect(page).toHaveURL(/project=web/);
    await expect(page.getByRole("heading", { name: "Ambiente recomendado" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Ferramentas base" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Checklist" })).toBeVisible();
    await expect(page.getByText(/Nada é instalado por esta página/).last()).toBeVisible();
    await expect(page.getByRole("link", { name: /Abrir o configurador completo/ })).toHaveAttribute("href", /\/agents/);
    await noHorizontalOverflow(page);
  });

  test("new areas stay inside a 390px viewport without horizontal scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of ["/feed", "/packages", "/open-source", "/challenges", "/career", "/documentation", "/environment"]) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, route).toBeLessThanOrEqual(1);
    }
  });
});
