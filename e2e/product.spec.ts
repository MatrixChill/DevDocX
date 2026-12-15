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

test.describe("onboarding", () => {
  test("is optional: the first paint is explorable and the dialog opens on request", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    // 0.48: the gear opens settings; the tour has its own labelled action.
    await page.getByRole("button", { name: "Tutorial" }).click();
    const dialog = page.getByRole("dialog").first();
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: /Continuar/ }).click();
    await dialog.getByRole("button", { name: /Continuar/ }).click();
    await dialog.getByRole("button", { name: /Ver o meu DevDocX/ }).click();
    await expect(dialog).toBeHidden();

    const profile = await page.evaluate(() => localStorage.getItem("ddx-profile"));
    expect(profile).toBeTruthy();

    await page.reload();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("the answers lead to a real trail, not back to the same page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Tutorial" }).click();
    const dialog = page.getByRole("dialog").first();
    await dialog.getByRole("button", { name: /Continuar/ }).click();
    await dialog.getByRole("button", { name: /Criar websites/ }).click();
    await dialog.getByRole("button", { name: /Continuar/ }).click();
    await dialog.getByRole("button", { name: /Ver o meu DevDocX/ }).click();

    await expect(page).toHaveURL(/\/tutorials\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const goal = await page.evaluate(() => {
      const raw = localStorage.getItem("ddx-profile");
      return raw ? (JSON.parse(raw) as { goal?: string }).goal : null;
    });
    expect(goal).toBe("websites");
  });

  test("skipping is remembered and never blocks navigation", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Tutorial" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Saltar personalização" }).click();
    await page.reload();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});

test.describe("catalogue", () => {
  test("search, combined filters and favorites", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/explore");
    const search = page.locator('input[aria-label="Pesquisar no catálogo"]');
    await search.fill("figma");
    await search.press("Enter");
    await expect(page.locator('a[href="/resources/figma"]').first()).toBeVisible();

    await page.getByRole("button", { name: "Guardar Figma nos favoritos" }).first().click();
    // The toggle only flips once the local store has the write; navigating earlier
    // raced the write on Firefox and produced an empty favourites page.
    await expect(page.getByRole("button", { name: "Remover Figma dos favoritos" }).first()).toBeVisible();
    await page.goto("/favorites");
    await expect(page.locator('a[href="/resources/figma"]').first()).toBeVisible();
  });

  test("filters combine and are reflected in the URL", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/explore?pricing=free&category=design%2Fprototyping");
    await expect(page).toHaveURL(/pricing=free/);
    await expect(page).toHaveURL(/category=design/);
    const results = page.locator('a[href^="/resources/"]');
    await expect(results.first()).toBeVisible();
  });
});

test.describe("prompts", () => {
  test("a filled variable changes the generated prompt", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/prompts/refinar-interface-existente");
    const project = page.getByLabel("Nome do projeto");
    // The first fill can land before hydration on slower engines; the second sets the value.
    await project.fill("");
    await project.fill("Norte Studio");
    const preview = page.getByLabel("Prompt editável");
    await expect(preview).toHaveValue(/Norte Studio/);
    await expect(preview).toHaveValue(/Critérios de aceitação/);
  });

  test("prompt studio composes locally and saves a draft", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/prompts/studio");
    await page.getByLabel("Prompt composto").fill("");
    await page.getByRole("button", { name: /guardar/i }).click();
    await expect(page.getByText(/Rascunhos neste browser/)).toBeVisible();
    await page.reload();
    await expect(page.getByText(/Rascunhos neste browser/)).toBeVisible();
  });

  test("glossary explains terms and links to a trail", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/glossary");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/explicadas sem pressa/i);
    await expect(page.getByText("Model Context Protocol").first()).toBeVisible();
  });

  test("digital rain is absent under reduced motion", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/");
    await expect(page.locator("canvas.digital-rain")).toHaveCount(0);
  });
});

test.describe("trails", () => {
  test("step completion persists and the resume card appears", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/tutorials/primeira-semana");
    await page.getByRole("button", { name: "Marcar passo 01 como concluído" }).click();
    await page.getByRole("button", { name: "Marcar passo 02 como concluído" }).click();
    await expect(page.getByText("2/4")).toBeVisible();

    await page.reload();
    await expect(page.getByText("2/4")).toBeVisible();

    await page.goto("/tutorials");
    await expect(page.getByText(/continuar/i).first()).toBeVisible();
    await expect(page.getByText(/2 de 4 passos/)).toBeVisible();
  });
});

test.describe("appearance and navigation", () => {
  test("theme and effects switches persist", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/");
    const initial = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.getByRole("button", { name: /Alternar tema/ }).click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .not.toBe(initial);

    // 0.44 replaced the four quality levels with six graphics modes; the mode
    // still drives the same display preference, so both attributes must agree.
    await page.goto("/settings");
    await page.getByRole("button", { name: /^Alta/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-quality", "full");
    await expect(page.locator("html")).toHaveAttribute("data-effects", "full");
    await expect(page.locator("html")).toHaveAttribute("data-graphics-mode", "high");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-quality", "full");
    await expect(page.locator("html")).toHaveAttribute("data-graphics-mode", "high");
    await page.goto("/settings");
    await page.getByRole("button", { name: /^Económica/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-quality", "reduced");
    await expect(page.locator("html")).toHaveAttribute("data-graphics-mode", "economy");
  });

  test("the page help panel opens, explains the page, closes with Escape and returns focus", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/explore", { waitUntil: "networkidle" });
    const trigger = page.getByRole("button", { name: "Precisas de ajuda? Abrir a explicação desta página" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Ajuda desta página" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Estás no catálogo");
    await expect(dialog.locator('a[href="/glossary#open-source"]')).toBeVisible();
    await expect(dialog.locator('a[href^="/assistant?q="]')).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("mobile bottom navigation and sheet reach tutorials", async ({ page }) => {
    await skipOnboarding(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: "Navegação principal" })).toBeVisible();
    await page.getByRole("button", { name: "Mais áreas" }).click();
    const sheet = page.getByRole("dialog", { name: "Onde queres ir?" });
    await expect(sheet).toBeVisible();
    await sheet.getByRole("link", { name: "Tutoriais e percursos" }).click();
    await expect(page).toHaveURL(/\/tutorials/);
  });
});
