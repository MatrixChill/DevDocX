import { expect, test } from "@playwright/test";

async function waitForHydration(page: import("@playwright/test").Page) {
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

async function setPreferences(
  page: import("@playwright/test").Page,
  values: Record<string, unknown>,
) {
  await page.evaluate((next) => {
    const current = JSON.parse(localStorage.getItem("ddx-preferences") ?? "{}") as Record<string, unknown>;
    localStorage.setItem("ddx-preferences", JSON.stringify({ ...current, ...next }));
  }, values);
  await page.reload({ waitUntil: "networkidle" });
  await waitForHydration(page);
}

test.describe("matrix showcase contract", () => {
  test.use({ reducedMotion: "no-preference" });

  test("the scene exposes direct routes to the effects it represents", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);

    await expect(page.locator(".spatial-scene-host canvas")).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('.spatial-links a[href="/effects/liquid-glass"]')).toBeVisible();
    await expect(page.locator('.spatial-links a[href="/effects/particle-sphere"]')).toBeVisible();
    await expect(page.locator('.spatial-links a[href="/effects/matrix-rain"]')).toBeVisible();

    await page.locator('.spatial-links a[href="/effects/matrix-rain"]').click();
    await expect(page).toHaveURL(/\/effects\/matrix-rain$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  for (const quality of ["reduced", "off"] as const) {
    test(`quality=${quality} removes animation but keeps navigation`, async ({ page }) => {
      await page.goto("/", { waitUntil: "networkidle" });
      await setPreferences(page, { quality });

      await expect(page.locator(".hero-rain canvas")).toHaveCount(0);
      await expect(page.locator(".spatial-scene-host canvas")).toHaveCount(0);
      await expect(page.locator(".spatial-particle-word canvas")).toHaveCount(0);
      await expect(page.locator(".matrix-entry")).toHaveCount(0);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator('.spatial-index a[href="/library?kind=effect"]')).toBeVisible();
    });
  }
});

test.describe("operating-system motion preference", () => {
  test.use({ reducedMotion: "reduce" });

  test("reduced motion wins over full graphics", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await setPreferences(page, { quality: "full", focus: false });

    await expect(page.locator(".hero-rain canvas")).toHaveCount(0);
    await expect(page.locator(".spatial-scene-host canvas")).toHaveCount(0);
    await expect(page.locator(".spatial-particle-word canvas")).toHaveCount(0);
    await expect(page.locator(".matrix-entry")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".spatial-poster")).toBeVisible();

    await page.goto("/library", { waitUntil: "networkidle" });
    await expect(page.locator(".matrix-ambience")).toHaveCount(0);
  });
});
