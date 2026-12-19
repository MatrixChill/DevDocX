import { expect, test } from "@playwright/test";

test.describe("signature lab", () => {
  test("filters twenty demos by intent without requiring technical vocabulary", async ({ page }) => {
    await page.goto("/effects/lab");
    await expect(page.locator(".sig-card")).toHaveCount(20);
    await page.getByRole("button", { name: "Quero um orb tridimensional." }).click();
    await expect(page.locator(".sig-card").first()).toBeVisible();
    await expect(page.locator(".sig-card__heading")).toContainText(["Fluid Orb", "Glass Orb"]);
    await expect(page.locator(".sig-card__heading")).toContainText(["Ferrofluid"]);

    await page.locator("#sig-search").fill("letras");
    await expect(page.locator(".sig-card").first()).toBeVisible();
    await expect(page.locator(".sig-card__heading").first()).toContainText("Kinetic Typography");
    await expect(page.locator(".sig-card").nth(1)).toContainText("Tipografia 3D");

    await page.locator("#sig-search").fill("transição cinematográfica");
    await expect(page.locator(".sig-card__heading").first()).toContainText("Túnel de Luz");
  });

  test("changes a palette and keeps a named preset after reload", async ({ page }) => {
    await page.goto("/effects/lab/fluid-orb");
    await expect(page.locator(".sig__stage canvas")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fluid Orb");

    await page.locator('button[title="Brasa"]').click();
    await expect(page.locator('button[title="Brasa"]')).toHaveAttribute("aria-pressed", "true");
    await page.getByPlaceholder("Nome do preset").fill("Review orb");
    await page.getByRole("button", { name: /Guardar preset/ }).click();
    await expect(page.getByText("Review orb")).toBeVisible();

    await page.reload();
    await expect(page.getByText("Review orb")).toBeVisible();
    const saved = await page.evaluate(() => localStorage.getItem("ddx-signature-presets-v1"));
    expect(saved).toContain("Review orb");
  });

  test("shows a fallback while the WebGL context is lost and recovers it", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "The lose/restore extension is exercised in Chromium.");
    await page.goto("/effects/lab/fluid-orb");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await expect(page.locator(".sig__stage canvas")).toBeVisible();
    const fallback = page.locator(".signature-fallback");
    await expect(fallback).toHaveCount(0);

    await page.evaluate(() => {
      const canvas = document.querySelector<HTMLCanvasElement>(".sig__stage canvas");
      const gl = canvas?.getContext("webgl");
      const extension = gl?.getExtension("WEBGL_lose_context");
      if (!extension) throw new Error("WEBGL_lose_context unavailable");
      (window as unknown as { __loseContext: WEBGL_lose_context }).__loseContext = extension;
      extension.loseContext();
    });
    await expect(fallback).toBeVisible();

    await page.evaluate(() => {
      (window as unknown as { __loseContext: WEBGL_lose_context }).__loseContext.restoreContext();
    });
    await expect(fallback).toHaveCount(0, { timeout: 10_000 });
    await expect(page.locator(".sig__stage canvas")).toBeVisible();
  });
});
