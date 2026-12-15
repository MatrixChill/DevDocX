import { test, expect, type Page } from "@playwright/test";

/**
 * Specs for the pages added in the expansion phase.
 *
 * These are smoke-level assertions on real user paths: a page that renders but
 * whose interactive core does nothing must fail. They do not replace the
 * dedicated audits (axe, visual) described in docs/ROADMAP.md.
 */

async function skipOnboarding(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* storage may be blocked */
    }
  });
}

test.describe("Effect Atlas", () => {
  test("lists every effect and opens a real demonstration", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/effects");
    await expect(page.locator("h1")).toContainText(/Efeitos que podes/i);
    const cards = page.locator('a[href^="/effects/"]');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThanOrEqual(16);

    await page.goto("/effects/liquid-glass");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/Demonstração/i).first()).toBeVisible();
    await expect(page.getByText(/Licença/i).first()).toBeVisible();
  });
});

test.describe("Build My Vision", () => {
  test("builds a deterministic plan from a brief", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/vision");
    await expect(page.locator("h1")).toContainText(/Diz o que vais construir/i);

    await page.getByLabel("O que queres construir?").fill(
      "Uma landing page para um estúdio de design, com portfólio e formulário de contacto.",
    );
    await page.getByRole("button", { name: /Construir a visão/i }).click();

    await expect(page.getByText(/Etapa|Passo/i).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Guardar no Workspace/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Exportar" })).toBeVisible();
  });
});

test.describe("Workspace", () => {
  test("creates a project locally and keeps it after reload", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/workspace");
    await expect(page.locator("h1")).toContainText(/Os teus projetos/i);
    // Wait for hydration: the controlled input would otherwise be reset by React
    // after fill() in slower engines, submitting an empty name.
    await expect(page.getByText("A ler este browser…")).toHaveCount(0);

    await page.getByLabel("Nome do projeto").fill("Projeto de teste E2E");
    await page.getByRole("button", { name: /Criar projeto/i }).click();
    await expect(page.getByText("Projeto de teste E2E").first()).toBeVisible();

    await page.reload();
    await expect(page.getByText("Projeto de teste E2E").first()).toBeVisible();
  });

  test("keeps a name typed before React handled the input", async ({ page }) => {
    // Regression: the create form used to be a controlled input. Text typed
    // before hydration lived only in the DOM, so React's state stayed empty and
    // submitting silently created nothing. Setting the DOM value without
    // dispatching an input event reproduces exactly that divergence.
    await skipOnboarding(page);
    await page.goto("/workspace");
    await expect(page.getByText("A ler este browser…")).toHaveCount(0);

    const typed = `Escrito antes da hidratação ${Date.now()}`;
    await page
      .getByLabel("Nome do projeto")
      .first()
      .evaluate((element, value) => {
        const input = element as HTMLInputElement;
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
        setter?.call(input, value);
      }, typed);

    await page.getByRole("button", { name: /Criar projeto/i }).click();
    await expect(page.getByText(typed, { exact: true }).first()).toBeVisible();
  });
});

test.describe("Pre-hydration text", () => {
  test("Prompt Studio does not let React reset text typed outside React", async ({ page }) => {
    // Same class of bug as the Workspace form: a controlled field is rendered by
    // the server, text typed before hydration lives only in the DOM, and the next
    // render writes the state back over it. Setting the DOM value without an input
    // event reproduces that divergence, and the select forces a re-render.
    await skipOnboarding(page);
    await page.goto("/prompts/studio");
    await expect(page.getByLabel("Template de prompt")).toBeVisible();

    const typed = `Escrito antes do React ${Date.now()}`;
    const field = page.getByLabel("Projeto").first();
    await field.evaluate((element, value) => {
      const input = element as HTMLInputElement;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setter?.call(input, value);
    }, typed);

    await page.getByLabel("Nível de detalhe").selectOption("breve");
    await expect(field).toHaveValue(typed);
  });

  test("Toolbox derives its result from what is typed", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/toolbox");

    const json = page.getByLabel("entrada").first();
    await json.fill('{"a":1}');
    await expect(page.getByText("JSON válido")).toBeVisible();

    await json.fill('{"a":}');
    await expect(page.getByText(/Inválido/)).toBeVisible();
  });
});

test.describe("Nexus Explorer", () => {
  test("filters the accessible list without breaking the map", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/nexus");
    await expect(page.locator("h1")).toContainText(/O catálogo visto como/i);

    const search = page.getByPlaceholder("Procurar ferramenta");
    await search.fill("figma");
    await expect(page.getByRole("link", { name: /Figma/i }).first()).toBeVisible();
    await expect(page.getByText(/Nenhum resultado|Nenhuma ferramenta/i)).toHaveCount(0);
  });
});
