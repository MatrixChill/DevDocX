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

test.describe("assistant without a provider", () => {
  test("falls back to catalogue search instead of pretending to answer", async ({ page }) => {
    // The repository may have a provider key configured. The fallback is a UI
    // contract, so simulate an unconfigured server instead of depending on the
    // ambient environment.
    await page.route("**/api/chat", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            error: "unconfigured",
            message:
              "Nenhum fornecedor de IA está configurado neste servidor. Usa a pesquisa do catálogo abaixo — funciona sem IA.",
            mode: "local",
          }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ configured: false, provider: "none", model: null, mode: "local" }),
        });
      }
    });
    await skipOnboarding(page);
    await page.goto("/assistant");
    await page.waitForLoadState("networkidle");
    const box = page.getByRole("textbox", { name: "Mensagem para o assistente" });
    await box.click();
    await box.pressSequentially("editor de código", { delay: 15 });
    const send = page.getByRole("button", { name: "Enviar" });
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.getByText(/Nenhum fornecedor de IA está configurado/i).first()).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/pesquisa do catálogo/i).first()).toBeVisible();
  });

  test("a provider failure is explained and never shown as a model answer", async ({ page }) => {
    await page.route("**/api/chat", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({ error: "unconfigured", message: "Sem fornecedor configurado neste servidor.", mode: "local" }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ configured: false, provider: "none", model: null, mode: "local" }),
        });
      }
    });
    await skipOnboarding(page);
    await page.goto("/assistant");
    await page.waitForLoadState("networkidle");
    const box = page.getByRole("textbox", { name: "Mensagem para o assistente" });
    await box.click();
    await box.pressSequentially("Recomenda um editor", { delay: 15 });
    const send = page.getByRole("button", { name: "Enviar" });
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.getByText(/Sem fornecedor configurado/i).first()).toBeVisible({ timeout: 20_000 });
  });

  test("a daily quota response keeps the deterministic catalogue answer", async ({ page }) => {
    await page.route("**/api/chat", async (route) => {
      if (route.request().method() === "POST") {
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          headers: { "retry-after": "3600" },
          body: JSON.stringify({
            error: "daily_limit",
            message:
              "O limite diário do assistente na beta foi atingido. A pesquisa no catálogo continua disponível; tenta novamente amanhã.",
            mode: "local",
          }),
        });
      } else {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            configured: true,
            disabled: false,
            provider: "groq",
            model: "openai/gpt-oss-120b",
            fallbackModels: ["openai/gpt-oss-20b"],
            mode: "provider",
            maxOutputTokens: 600,
            limits: {
              perTenMinutes: 4,
              perDay: 12,
              globalPerMinute: 2,
              globalPerDay: 75,
              tokenBudgetPerMinute: 6000,
              tokenBudgetPerDay: 160000,
              concurrentStreams: 2,
              store: "shared",
            },
          }),
        });
      }
    });
    await skipOnboarding(page);
    await page.goto("/assistant");
    await page.waitForLoadState("networkidle");
    const box = page.getByRole("textbox", { name: "Mensagem para o assistente" });
    await box.click();
    await box.pressSequentially("editor de código", { delay: 15 });
    const send = page.getByRole("button", { name: "Enviar" });
    await expect(send).toBeEnabled();
    await send.click();
    await expect(page.getByText(/O limite diário do assistente na beta foi atingido/i).first()).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByText(/Modo de pesquisa local/i).first()).toBeVisible();
  });

  test("shows the AI status on a mobile viewport without overflow", async ({ page }) => {
    await page.route("**/api/chat", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            configured: true,
            disabled: false,
            provider: "groq",
            model: "openai/gpt-oss-120b",
            fallbackModels: ["openai/gpt-oss-20b"],
            mode: "provider",
            maxOutputTokens: 600,
            limits: {
              perTenMinutes: 4,
              perDay: 12,
              globalPerMinute: 2,
              globalPerDay: 75,
              tokenBudgetPerMinute: 6000,
              tokenBudgetPerDay: 160000,
              concurrentStreams: 2,
              store: "shared",
            },
          }),
        });
      } else {
        await route.continue();
      }
    });
    await skipOnboarding(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/assistant");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(/IA ativa · openai\/gpt-oss-120b/i).first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
