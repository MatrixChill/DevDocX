import { expect, test } from "@playwright/test";

async function waitForHydration(page: import("@playwright/test").Page) {
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

test.describe("language switch", () => {
  test("the server renders the locale, metadata and page copy before hydration", async ({ request }) => {
    const response = await request.get("/", {
      headers: { Cookie: "ddx-locale=en" },
    });
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toMatch(/<html[^>]*lang="en"/);
    expect(html).toContain("<title>DevDocX — Discover. Build. Evolve.</title>");
    expect(html).toContain("Everything a developer needs. In one place.");
    expect(html).not.toContain("Tudo o que um programador precisa");
  });

  test("catalogue filters follow the language without changing their identifiers", async ({ page, context }) => {
    await context.addCookies([
      { name: "ddx-locale", value: "en", domain: "127.0.0.1", path: "/" },
    ]);
    await page.goto("/explore", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const price = page.getByRole("button", { name: /^Price/ });
    await expect(price).toBeVisible();
    await expect(page.getByRole("button", { name: /More filters/ })).toBeVisible();
    await price.click();
    await expect(page.getByRole("button", { name: "Free", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Free", exact: true }).click();
    await expect(page).toHaveURL(/pricing=free/);
  });

  test("breadcrumbs translate the section and category, not only the page title", async ({ page, context }) => {
    await context.addCookies([
      { name: "ddx-locale", value: "en", domain: "127.0.0.1", path: "/" },
    ]);
    await page.goto("/resources/yara", { waitUntil: "networkidle" });
    await waitForHydration(page);
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs).toContainText("Catalogue");
    await expect(crumbs).toContainText("Cybersecurity");
    await expect(crumbs).toContainText("Malware analysis");
    await expect(crumbs).not.toContainText("Cibersegurança");
    await expect(crumbs).not.toContainText("Análise de malware");
  });

  test("the onboarding questions are translated", async ({ page, context }) => {
    await context.addCookies([
      { name: "ddx-locale", value: "en", domain: "127.0.0.1", path: "/" },
    ]);
    await page.goto("/settings", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await page.getByRole("button", { name: "Retake the three questions" }).click();
    await expect(page.getByRole("heading", { name: "So the site speaks your language." })).toBeVisible();
    await expect(page.getByText("Do you already know how to code?", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "I have never coded" })).toBeVisible();
  });

  test("the assistant chrome and suggestions are translated", async ({ page, context }) => {
    await context.addCookies([
      { name: "ddx-locale", value: "en", domain: "127.0.0.1", path: "/" },
    ]);
    await page.goto("/assistant", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Ask the catalogue, not the void.");
    await expect(page.locator("#conteudo").getByText("Learn", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /I want to start coding/ })).toBeVisible();
    await expect(page.getByRole("heading", { name: "In this conversation" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Limits" })).toBeVisible();
  });

  test("the page help panel follows the English interface", async ({ page, context }) => {
    await context.addCookies([
      { name: "ddx-locale", value: "en", domain: "127.0.0.1", path: "/" },
    ]);
    await page.goto("/library", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await page.getByRole("button", { name: "Need help? Open this page's explanation" }).click();
    const dialog = page.getByRole("dialog", { name: "Help for this page" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("You are in the universal library");
    await expect(dialog).toContainText("Saved › Favourites");
  });

  test("the cookie wins over a stale localStorage locale", async ({ page, context }) => {
    await context.addCookies([
      { name: "ddx-locale", value: "en", domain: "127.0.0.1", path: "/" },
    ]);
    await page.addInitScript(() => localStorage.setItem("ddx-locale", "pt"));
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: "Settings" }).first()).toBeVisible();
  });


  test.use({ reducedMotion: "reduce" });

  test("switching to English keeps the current page and saved state", async ({ page }) => {
    await page.goto("/design/liquid-glass", { waitUntil: "load" });
    await waitForHydration(page);

    const saved = {
      version: 1,
      items: [{ ref: "resource:next-js", addedAt: "2026-12-05T10:00:00.000Z" }],
      collections: [
        {
          id: "collection-test",
          name: "Test collection",
          items: ["resource:next-js"],
          createdAt: "2026-12-05T10:00:00.000Z",
          updatedAt: "2026-12-05T10:00:00.000Z",
        },
      ],
    };
    await page.evaluate((state) => {
      localStorage.setItem("ddx-saved-v1", JSON.stringify(state));
    }, saved);

    await page.locator('.locale-toggle button[lang="en"]').first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveURL(/\/design\/liquid-glass$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Liquid Glass");
    await expect(page.getByText(/An Apple material announced in 2025/)).toBeVisible();

    await expect
      .poll(() => page.evaluate(() => localStorage.getItem("ddx-saved-v1")))
      .toBe(JSON.stringify(saved));

    await page.goto("/design", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Styles with technique");

    await page.goto("/prompts", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("verifiable work");
    await expect(page.getByText(/Refine an existing interface without rebuilding it/).first()).toBeVisible();
    await expect(page.getByText(/remain in Portuguese/)).toHaveCount(0);

    await page.goto("/tutorials", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Learn in the right order");
    await expect(page.getByText(/Your first week programming/).first()).toBeVisible();
    await expect(page.getByText(/remain in Portuguese/)).toHaveCount(0);

    await page.goto("/glossary", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Words everyone uses");
    await expect(page.getByText("A program you use by typing commands.")).toBeVisible();

    await page.locator('.locale-toggle button[lang="pt"]').first().click();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    await expect(page).toHaveURL(/\/glossary$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Palavras que toda a gente usa");
  });
});
