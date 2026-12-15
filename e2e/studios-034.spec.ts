import { expect, test, type Page } from "@playwright/test";

async function replaceText(locator: import("@playwright/test").Locator, text: string) {
  // WebKit ignores Playwright's `fill` for these controlled fields, so this
  // types like a person: select all, then type. It still exercises the real
  // onChange path in every engine.
  await locator.click();
  await locator.press("ControlOrMeta+A");
  await locator.pressSequentially(text);
}

async function useLocale(page: Page, locale: "en" | "pt") {
  await page.context().addCookies([
    { name: "ddx-locale", value: locale, url: "http://127.0.0.1:3000" },
  ]);
}

test.describe("Typography Studio", () => {
  test("changes the text, family, size and compares two faces", async ({ page }) => {
    await page.goto("/design/typography");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Tipografia real");

    const text = page.getByLabel("Texto de demonstração");
    await replaceText(text, "Aa Bb Cc — tipo real");
    await expect(page.locator(".ts-preview__stage")).toContainText("Aa Bb Cc — tipo real");

    await page.getByRole("button", { name: /Space Grotesk/ }).first().click();
    await expect(page.locator(".ts-preview__stage .ts-sample").first()).toHaveCSS(
      "font-family",
      /Space Grotesk/,
    );

    const sizeField = page.locator(".ts-field").filter({ hasText: "Tamanho" }).first();
    await sizeField.locator('input[type="range"]').fill("96");
    await expect(page.locator(".ts-export")).toContainText("font-size: 96px");

    await page.getByRole("checkbox").check();
    await expect(page.locator(".ts-compare")).toBeVisible();
    await page.locator(".ts-field select").selectOption("inter");
    await expect(page.locator(".ts-compare")).toContainText("Inter");
  });

  test("saves a face to the shared saved store", async ({ page }) => {
    await page.goto("/design/typography?font=fraunces");
    await page.getByRole("button", { name: /Guardar: Fraunces/ }).click();
    await page.goto("/favorites");
    await expect(page.locator(".saved-page-wrap")).toContainText("Fraunces");
  });
});

test.describe("Color & Gradient Studio", () => {
  test("applies a palette, measures contrast and composes a gradient", async ({ page }) => {
    await page.goto("/design/color");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Cor aplicada");

    await page.getByRole("button", { name: /Cobalt Glass/ }).first().click();
    await expect(page.locator(".cs-export")).toContainText("--color-accent: #4da3ff;");

    const rows = page.locator(".cs-contrast tbody tr");
    await expect(rows).toHaveCount(5);
    await expect(rows.first()).toContainText(":");

    await page.getByRole("button", { name: "Cónico", exact: true }).click();
    await expect(page.locator(".cs-gradient-preview")).toHaveAttribute(
      "style",
      /conic-gradient/,
    );

    await page.getByRole("button", { name: "Claro", exact: true }).click();
    await expect(page.locator(".cs-export")).toContainText('data-theme="light"');

    await page.getByRole("button", { name: "Comparar temas" }).click();
    await expect(page.locator(".cs-applied")).toHaveCount(2);
  });

  test("keeps a custom preset after a reload", async ({ page }) => {
    await page.goto("/design/color");
    await replaceText(page.getByLabel("Nome do preset"), "Studio test");
    await page.getByRole("button", { name: /Guardar preset/ }).click();
    await expect(page.locator(".cs-preset")).toContainText("Studio test");
    await page.reload();
    await expect(page.locator(".cs-preset")).toContainText("Studio test");
  });
});

test.describe("English component pages", () => {
  test("render English technique, accessibility and usage", async ({ page }) => {
    await useLocale(page, "en");
    await page.goto("/design/components/liquid-button");
    await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Accessibility" })).toBeVisible();
    await expect(page.getByText("When to use it", { exact: false })).toBeVisible();
    await expect(page.getByText("Como funciona", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Técnica", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Acessibilidade", { exact: true })).toHaveCount(0);
    await expect(page.getByText(/Translucent layer with backdrop-filter/).first()).toBeVisible();
  });
});

test("controls come before the galleries on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/design/typography");
  const preview = await page.locator(".ts-preview").boundingBox();
  const controls = await page.locator(".ts-controls").boundingBox();
  const gallery = await page.locator("#ts-gallery-title").boundingBox();
  expect(preview!.y).toBeLessThan(controls!.y);
  expect(controls!.y).toBeLessThan(gallery!.y);

  await page.goto("/design/color");
  const applied = await page.locator(".cs-applied").first().boundingBox();
  const colorControls = await page.locator(".cs-controls").boundingBox();
  const palettes = await page.locator("#cs-palettes-title").boundingBox();
  expect(applied!.y).toBeLessThan(colorControls!.y);
  expect(colorControls!.y).toBeLessThan(palettes!.y);
});

test.describe("mobile layout", () => {
  for (const width of [320, 390]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const path of [
        "/design",
        "/design/components",
        "/design/components/liquid-button",
        "/design/typography",
        "/design/color",
      ]) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow, path).toBeLessThanOrEqual(0);
      }
    });
  }
});
