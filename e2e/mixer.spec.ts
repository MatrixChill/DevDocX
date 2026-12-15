import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const stage = ".mx-stage";

test.describe("creative mixer", () => {
  test("a control redraws the composition", async ({ page }) => {
    await page.goto("/mixer");
    await page.waitForLoadState("networkidle");
    const accent = () => page.locator(stage).evaluate((node) => getComputedStyle(node).getPropertyValue("--mx-accent").trim());
    const before = await accent();
    await page.getByRole("button", { name: /^(Paleta|Palette):/ }).click();
    await page.getByRole("option", { name: /Sinal|Signal/ }).click();
    await expect.poll(accent).not.toBe(before);
  });

  test("keyboard reaches the sliders and changes a token", async ({ page }) => {
    await page.goto("/mixer");
    await page.waitForLoadState("networkidle");
    const slider = page.locator(".mixer__slider input").nth(8);
    await slider.focus();
    const before = await page.locator(stage).evaluate((node) => getComputedStyle(node).getPropertyValue("--mx-type-scale").trim());
    await page.keyboard.press("ArrowRight");
    const after = await page.locator(stage).evaluate((node) => getComputedStyle(node).getPropertyValue("--mx-type-scale").trim());
    expect(after).not.toBe(before);
  });

  test("reduced motion stops the animation but keeps the material", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/mixer");
    await page.waitForLoadState("networkidle");
    await expect(page.locator(stage)).toHaveAttribute("data-motion", "off");
    await expect(page.locator(".mx-stage__orb")).toBeVisible();
    await expect(page.locator(".mixer__status")).toContainText(/animação está desligada|Animation is off/);
  });

  test("exports download with the recipe name", async ({ page }) => {
    await page.goto("/mixer");
    await page.waitForLoadState("networkidle");
    for (const [label, extension] of [
      ["Prompt", "md"],
      ["CSS", "css"],
      ["JSON", "json"],
    ] as const) {
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: label, exact: true }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(new RegExp(`^devdocx-mixer-(nebulosa|nebula)-landing\\.${extension}$`));
    }
  });

  test("saving to a board survives a reload", async ({ page }) => {
    await page.goto("/mixer");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Guardar no Creative Board|Save to Creative Board/ }).click();
    await expect(page.locator(".mixer__boards li")).toHaveCount(1);
    await page.reload();
    await expect(page.locator(".mixer__boards li")).toHaveCount(1);
  });

  test("the saved board link opens that board, not an empty saved list", async ({ page }) => {
    await page.goto("/mixer");
    await page.waitForLoadState("networkidle");
    await page.getByRole("button", { name: /Guardar no Creative Board|Save to Creative Board/ }).click();
    await page.getByRole("link", { name: /Abrir o board e o prompt|Open the board and its prompt/ }).click();
    await expect(page).toHaveURL(/\/favorites\?board=/);
    await expect(page.locator(".saved-board")).toBeVisible();
    await expect(page.locator(".saved-mixers article")).toHaveCount(1);
  });

  test("has no critical axe violations", async ({ page }) => {
    await page.goto("/mixer");
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.filter((violation) => violation.impact === "critical").map((violation) => violation.id)).toEqual([]);
  });
});
