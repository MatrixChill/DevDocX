import { test, expect, type Page } from "@playwright/test";

async function skipOnboarding(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
      localStorage.setItem("ddx-tour-v1", JSON.stringify({ version: 1, status: "dismissed", step: 0, seen: [] }));
    } catch {
      /* storage may be blocked */
    }
  });
}

test.describe("navigation names", () => {
  test("the gear opens settings and the rail marks it active", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await page.locator('header a[href="/settings"]').first().click();
    await expect(page).toHaveURL(/\/settings/);

    const rail = page.locator(".app-rail");
    await expect(rail.getByRole("link", { name: "Definições" })).toHaveAttribute("aria-current", "page");
    await expect(rail.getByRole("link", { name: "Biblioteca" })).not.toHaveAttribute("aria-current", "page");
  });

  test("the breadcrumb shows the resource name, not its id", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/library");
    await expect(page.locator("html")).toHaveAttribute("data-library", "ready");
    const first = page.locator('a[href^="/library/item/"]').first();
    await expect(first).toBeVisible();
    await first.click();
    await expect(page).toHaveURL(/\/library\/item\//);
    const heading = (await page.locator("h1").first().textContent())?.trim() ?? "";
    expect(heading.length).toBeGreaterThan(0);
    const crumb = page.locator('nav[aria-label="Breadcrumb"] [aria-current="page"]');
    await expect(crumb).toContainText(heading);
    expect(await crumb.textContent()).not.toMatch(/item/i);
  });

  test("design discovery names each entry without a new hub", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/design");
    const section = page.getByRole("region", { name: "Começa pelo que precisas" });
    await expect(section).toBeVisible();
    await expect(section.locator("a")).toHaveCount(14);
    await expect(section.getByRole("link", { name: /Liquid Glass/ })).toHaveAttribute("href", "/lab/glass");
  });
});

test.describe("shared picker", () => {
  test("opens, selects and closes with Escape on the desktop layout", async ({ page }) => {
    await skipOnboarding(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/vision");

    const trigger = page.getByRole("button", { name: /^Tipo de projeto/ });
    await trigger.click();
    const list = page.getByRole("listbox", { name: "Tipo de projeto" });
    await expect(list).toBeVisible();

    const options = list.getByRole("option");
    await expect(options.first()).toHaveAttribute("aria-selected", "true");
    const second = ((await options.nth(1).textContent()) ?? "").trim();
    await options.nth(1).click();
    await expect(list).toHaveCount(0);
    await expect(trigger).toContainText(second);

    await trigger.click();
    await expect(list).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("keeps the native select on a phone viewport", async ({ page }) => {
    await skipOnboarding(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/vision");
    const native = page.locator("select.ddx-select-native").first();
    await expect(native).toBeVisible();
    await expect(page.getByRole("button", { name: /^Tipo de projeto/ })).toBeHidden();
  });

  test("the library sort is a listbox, not a native select", async ({ page }) => {
    await skipOnboarding(page);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/library");
    await expect(page.locator("html")).toHaveAttribute("data-library", "ready");
    await expect(page.locator(".library-error")).toHaveCount(0);
    const sort = page.getByRole("button", { name: /^Ordenar/ });
    await sort.click();
    const list = page.getByRole("listbox", { name: "Ordenar" });
    await expect(list).toBeVisible();
    const second = ((await list.getByRole("option").nth(1).textContent()) ?? "").trim();
    await list.getByRole("option").nth(1).click();
    await expect(list).toHaveCount(0);
    await expect(sort).toContainText(second);
  });
});

test.describe("context and scroll", () => {
  test("quick look keeps the gallery, its filters and the scroll position", async ({ page }) => {
    await skipOnboarding(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/library?area=web");
    await expect(page.locator("html")).toHaveAttribute("data-library", "ready");
    const quick = page.getByRole("button", { name: /^Pré-visualizar / }).first();
    // Playwright scrolls the card into view to click it; measure after that.
    await quick.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, window.scrollY));
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(200);
    await quick.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.mouse.wheel(0, 600);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    const after = await page.evaluate(() => window.scrollY);
    expect(Math.abs(after - before)).toBeLessThan(4);
    await expect(page).toHaveURL(/area=web/);
  });

  test("the effect atlas keeps the scroll position while families change", async ({ page }) => {
    await skipOnboarding(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/effects");
    await page.evaluate(() => window.scrollTo(0, 900));
    const before = await page.evaluate(() => window.scrollY);
    await page.getByRole("navigation").first().scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 900));
    const family = page.locator('a[href^="/effects?familia="]').first();
    await family.click();
    await expect(page).toHaveURL(/familia=/);
    const after = await page.evaluate(() => window.scrollY);
    expect(Math.abs(after - before)).toBeLessThan(4);
  });
});

test.describe("graphics state", () => {
  test("leaving Essential restores effects instead of keeping them off", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/settings");
    await page.getByRole("button", { name: /^Essencial/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-quality", "off");
    await page.getByRole("button", { name: /^Automático/ }).click();
    await expect(page.locator("html")).toHaveAttribute("data-graphics-mode", "auto");
    await expect(page.locator("html")).toHaveAttribute("data-quality", "balanced");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-quality", "balanced");
  });
});
