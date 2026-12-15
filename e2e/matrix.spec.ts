import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

async function waitForHydration(page: import("@playwright/test").Page) {
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

test.describe("matrix identity", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);
  });

  test("the hero rain mounts and paints glyphs", async ({ page }) => {
    const canvas = page.locator(".hero-rain canvas.digital-rain");
    await expect(canvas).toHaveCount(1);
    await expect.poll(async () =>
      canvas.evaluate((element) => {
        const source = element as HTMLCanvasElement;
        const context = source.getContext("2d");
        if (!context) return 0;
        const { data } = context.getImageData(0, 0, source.width, source.height);
        let painted = 0;
        for (let index = 3; index < data.length; index += 64) {
          if ((data[index] ?? 0) > 0) painted += 1;
        }
        return painted;
      }),
    ).toBeGreaterThan(20);
  });

  test("the particle word and global ambience mount on a wide viewport", async ({ page }) => {
    const word = page.locator(".spatial-particle-word canvas");
    await expect(word).toBeVisible();
    await expect.poll(async () => (await word.boundingBox())?.height ?? 0).toBeGreaterThan(50);
    await expect(page.locator(".matrix-ambience")).toHaveCount(0);
    await page.goto("/library", { waitUntil: "networkidle" });
    await expect(page.locator(".matrix-ambience")).toHaveAttribute("data-mode", "archive");
  });

  test("section navigation shows the page code and the matrix veil", async ({ page }) => {
    await page.evaluate(() => {
      type AuditWindow = Window & { __matrixSeen?: { veils: number; entries: number } };
      const target = window as AuditWindow;
      target.__matrixSeen = { veils: 0, entries: 0 };
      const observer = new MutationObserver(() => {
        if (document.querySelector(".route-veil")) target.__matrixSeen!.veils = 1;
        if (document.querySelector(".matrix-entry")) target.__matrixSeen!.entries = 1;
      });
      observer.observe(document.body, { childList: true, subtree: true });
    });

    await page.locator('.app-rail a[href="/design"]').click();
    await expect(page).toHaveURL(/\/design$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          type AuditWindow = Window & { __matrixSeen?: { veils: number; entries: number } };
          return (window as AuditWindow).__matrixSeen;
        }),
      )
      .toEqual({ veils: 1, entries: 1 });
    await expect(page.locator(".matrix-entry__label")).toContainText("DESIGN");
  });

  test("focus mode removes every decorative matrix layer", async ({ page }) => {
    await page.evaluate(() => {
      const preferences = JSON.parse(localStorage.getItem("ddx-preferences") ?? "{}") as Record<string, unknown>;
      localStorage.setItem(
        "ddx-preferences",
        JSON.stringify({ ...preferences, quality: "full", focus: true }),
      );
    });
    await page.reload({ waitUntil: "networkidle" });
    await waitForHydration(page);
    await expect(page.locator(".hero-rain canvas")).toHaveCount(0);
    await expect(page.locator(".matrix-field")).toBeHidden();
    await expect(page.locator(".matrix-entry")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/library", { waitUntil: "networkidle" });
    await expect(page.locator(".matrix-ambience")).toHaveCount(0);
  });
});
