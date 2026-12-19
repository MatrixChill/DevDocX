import { expect, test, type Page } from "@playwright/test";

async function useLocale(page: Page, locale: "en" | "pt") {
  await page.context().addCookies([
    { name: "ddx-locale", value: locale, url: "http://127.0.0.1:3000" },
    { name: "ddx-locale", value: locale, url: "http://127.0.0.1:3100" },
  ]);
}

test.describe("Icon Studio", () => {
  test("searches a real icon set and opens an individual icon", async ({ page }) => {
    await page.goto("/design/icons");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Símbolos reais");
    await expect(page.locator(".ics-card")).toHaveCount(72);

    await page.goto("/design/icons?set=simple-icons&q=github");
    const github = page.locator(".ics-card").filter({ has: page.locator(".ics-card__name", { hasText: /^Github$/ }) });
    await expect(github).toHaveCount(1);
    await github.scrollIntoViewIfNeeded();
    await expect(github.locator(".ics-card__main svg")).toBeVisible();
    await github.locator(".ics-card__main").click();
    await expect(page.locator(".ics-detail__name")).toHaveText("Github");
    await expect(page.locator(".ics-detail__sub")).toContainText("Simple Icons");
    await expect(page).toHaveURL(/icon=simple-icons-github/);
    await expect(page.locator(".ics-stage svg")).toBeVisible();
  });

  test("changes size, colour, stroke, rotation and copies the SVG", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Clipboard permissions are only granted in Chromium here.");
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/design/icons?icon=lucide-house");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

    const size = page.locator(".ics-controls .ics-field").filter({ hasText: "Tamanho" }).locator("input");
    await size.fill("96");
    await expect(page.locator(".ics-stage svg")).toHaveAttribute("width", "96");

    await page.locator(".ics-controls input[type=color]").fill("#ff3366");
    await expect(page.locator(".ics-stage svg")).toHaveAttribute("color", "#ff3366");

    await page.locator(".ics-controls .ics-field").filter({ hasText: "Espessura" }).locator("input").fill("3");
    await expect(page.locator(".ics-stage svg")).toHaveAttribute("stroke-width", "3");

    await page.getByRole("button", { name: "90°" }).click();
    await expect(page.locator(".ics-stage svg")).toHaveAttribute("style", /rotate\(90deg\)/);

    await page.locator(".ics-action").filter({ hasText: "Copiar SVG" }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain("<svg");
    expect(copied).toContain('width="96"');
    expect(copied).toContain("rotate(90deg)");
  });

  test("compares icons and keeps a favourite in the shared store", async ({ page }) => {
    await page.goto("/design/icons?icon=lucide-house");
    await page.locator(".ics-card__compare").nth(0).click();
    await page.locator(".ics-card__compare").nth(1).click();
    await expect(page.locator(".ics-compare__item")).toHaveCount(2);
    await expect(page.locator(".ics-compare")).toContainText("/3");

    await page.getByRole("button", { name: /Guardar: House/ }).click();
    await page.goto("/favorites");
    await expect(page.locator(".saved-page-wrap")).toContainText("House");
    await expect(page.locator(".saved-page-wrap")).toContainText("Lucide");
  });

  test("shows real interface pieces with the chosen icon", async ({ page }) => {
    await page.goto("/design/icons?icon=lucide-house");
    await expect(page.locator(".ics-toolbar > svg")).toBeVisible();
    await expect(page.locator(".ics-sidebar svg")).toHaveCount(2);
    await expect(page.locator(".ics-btn--primary svg")).toBeVisible();
    await expect(page.locator(".ics-input svg")).toBeVisible();
  });

  test("renders English copy", async ({ page }) => {
    await useLocale(page, "en");
    await page.goto("/design/icons");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Real symbols");
    await expect(page.getByRole("button", { name: "Search" }).first()).toBeVisible();
  });
});

test.describe("Icon Studio layout", () => {
  for (const width of [320, 390, 768]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/design/icons");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test("orders preview, controls and gallery on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/design/icons?icon=lucide-house");
    const preview = await page.locator(".ics-preview").boundingBox();
    const controls = await page.locator(".ics-controls").boundingBox();
    const gallery = await page.locator(".ics-gallery").boundingBox();
    expect(preview!.y).toBeLessThan(controls!.y);
    expect(controls!.y).toBeLessThan(gallery!.y);
  });
});
