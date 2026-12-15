import { expect, test } from "@playwright/test";

test.describe("effect laboratory comparison", () => {
  test.use({ reducedMotion: "reduce" });

  test("pins configuration A and compares it with the editable B", async ({ page }) => {
    await page.goto("/library/item/effect-liquid-glass", { waitUntil: "networkidle" });
    await expect(page.locator(".demo-lab")).toBeVisible();

    const compare = page.getByRole("button", { name: "Comparar A/B" });
    await compare.click();
    await expect(page.locator(".demo-lab__stages")).toHaveAttribute("data-compare", "true");
    await expect(page.locator(".demo-lab__stage")).toHaveCount(2);
    await expect(page.locator(".demo-lab__stage-tag")).toHaveCount(2);

    const range = page.locator('.demo-lab__range input[type="range"]').first();
    await range.focus();
    await range.press("ArrowRight");

    await expect(page.getByRole("button", { name: "Fechar A/B" })).toBeVisible();
    await page.getByRole("button", { name: "Fechar A/B" }).click();
    await expect(page.locator(".demo-lab__stage")).toHaveCount(1);
  });
});
