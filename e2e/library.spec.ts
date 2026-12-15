import { expect, test } from "@playwright/test";

test.describe("universal library", () => {
  test("discovers, filters, saves and keeps state across languages", async ({ page }) => {
    await page.goto("/library");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Tudo o que podes experimentar");
    await expect(page.locator(".library-card")).toHaveCount(24);
    await page.getByRole("button", { name: /Carregar mais/ }).click();
    await expect(page.locator(".library-card")).toHaveCount(48);

    // The grid is server-rendered before React attaches. Wait for the marker the
    // client component sets after hydration, then type like a person.
    await page.locator("html[data-library='ready']").waitFor({ timeout: 20_000 });
    const search = page.getByPlaceholder("Procurar por nome, técnica ou objetivo…");
    await search.click();
    await search.pressSequentially("liquid glass", { delay: 10 });
    await expect(page.locator(".library-card").first()).toContainText(/glass/i);
    expect(await page.locator(".library-card").count()).toBeLessThan(48);

    const firstCard = page.locator(".library-card").first();
    await firstCard.hover();
    await firstCard.getByRole("button", { name: /Guardar/ }).click();
    await expect(firstCard.getByRole("button", { name: /Remover dos guardados/ })).toBeVisible();

    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Everything you can try");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByPlaceholder("Search by name, technique or intent…")).toBeVisible();

    await page.goto("/favorites");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Everything you saved");
    await expect(page.locator(".saved-list li")).toHaveCount(1);
    await expect(page.locator(".saved-list")).toContainText(/glass/i);
  });

  test("paginates and quick-looks without leaving the gallery", async ({ page }) => {
    await page.goto("/library");
    await page.locator("html[data-library='ready']").waitFor({ timeout: 20_000 });
    const meta = page.locator(".library-pagination__meta");
    await expect(meta).toContainText("Página 1");
    await expect(page.locator(".library-card")).toHaveCount(24);

    await page.getByRole("button", { name: "Página 2", exact: true }).click();
    await expect(meta).toContainText("Página 2");
    await expect(page.locator(".library-card")).toHaveCount(24);

    await page.getByRole("button", { name: "Página anterior" }).click();
    await expect(meta).toContainText("Página 1");

    await page.locator(".library-card").first().scrollIntoViewIfNeeded();
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.locator(".library-card__quick").first().click();
    const dialog = page.locator("dialog.library-look");
    await expect(dialog).toBeVisible();
    const firstTitle = await dialog.locator("h2").textContent();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.locator("h2")).not.toHaveText(firstTitle ?? "");

    // A collection can be created and filled without leaving the gallery.
    await dialog.getByText("Coleção", { exact: true }).click();
    await dialog.getByRole("textbox", { name: "Nome da nova coleção" }).fill("Teste inline");
    await dialog.getByRole("button", { name: "Criar" }).click();
    await expect(dialog.getByRole("status")).toContainText("Adicionado a Teste inline");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
  });

  test("individual external resource is honest about preview mode", async ({ page }) => {
    await page.goto("/library/item/video-remotion");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Remotion");
    await expect(page.getByText("Demonstração externa").first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Abrir fonte original/ })).toHaveAttribute("href", /remotion/);
    await expect(page.locator(".item-prompt pre")).toContainText("Critérios de aceitação");
  });

  test("mobile keeps filters and a save action reachable", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/library");
    await page.locator(".library-select select").first().selectOption("effect");
    await expect(page.locator(".library-card")).not.toHaveCount(0);
    const card = page.locator(".library-card").first();
    await expect(card.getByRole("button", { name: /Guardar/ })).toBeVisible();
  });

  test("a library source page groups its catalogued components without claiming full coverage", async ({ page }) => {
    await page.goto("/library/source/reactbits");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("React Bits");
    await expect(page.getByText(/não é a lista integral de componentes/i)).toBeVisible();
    await expect(page.locator(".library-card")).not.toHaveCount(0);
    await expect(page.locator(".source-hero").getByRole("link", { name: /Documentação/ })).toHaveAttribute("href", /reactbits/);
  });

  test("quick preview moves to the next result without closing", async ({ page }) => {
    await page.goto("/explore?view=gallery");
    const trigger = page.locator(".quick-preview-trigger").first();
    await trigger.click();
    const dialog = page.locator("dialog.quick-preview[open]");
    await expect(dialog).toBeVisible();
    const firstTitle = await dialog.locator(".quick-preview__title").innerText();
    await dialog.getByRole("button", { name: "Seguinte" }).click();
    await expect(dialog.locator(".quick-preview__title")).not.toHaveText(firstTitle);
    await expect(dialog).toBeVisible();
  });

  test("the sources index reaches every ecosystem page", async ({ page }) => {
    await page.goto("/library/source");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Bibliotecas e ecossistemas");
    await expect.poll(() => page.locator(".source-index-card").count()).toBeGreaterThan(20);
    await page.getByRole("link", { name: /React Bits/ }).click();
    await expect(page).toHaveURL(/\/library\/source\/reactbits$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("React Bits");
  });

  test("the command palette offers real recovery paths when nothing matches", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await page.getByRole("button", { name: /Pesquisar, perguntar ou descrever/ }).click();
    // The catalogue now answers “apple” with real references, so the recovery
    // path is checked with a brief that has no direct match yet.
    await page.getByRole("textbox", { name: "Pesquisar", exact: true }).fill("quero um site de padaria artesanal");
    const palette = page.getByRole("dialog", { name: "Pesquisa universal" });
    await expect(palette.getByText(/caminho sugerido/).first()).toBeVisible();
    await expect(palette.getByText(/Perguntar à IA|Pedir ao assistente/)).toBeVisible();
  });
});
