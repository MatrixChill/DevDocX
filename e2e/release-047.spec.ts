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

test.describe("payload budget", () => {
  test("the homepage stays inside the 250 KB HTML budget", async ({ request }) => {
    const response = await request.get("/");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(Buffer.byteLength(html, "utf8")).toBeLessThan(250_000);
  });

  test("the 404 page no longer ships the stylesheet twice", async ({ request }) => {
    const response = await request.get("/esta-rota-nao-existe-047");
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(Buffer.byteLength(html, "utf8")).toBeLessThan(80_000);
    // The 296 KB inline stylesheet used to be embedded twice in the payload.
    expect((html.match(/@layer properties/g) ?? []).length).toBeLessThanOrEqual(1);
  });
});

test.describe("captured posters", () => {
  test("every showcase card shows a loaded still of its own demonstration", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/");
    const images = page.locator(".showcase__poster img");
    await expect(images).toHaveCount(8);
    await page.locator(".showcase").scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll<HTMLImageElement>(".showcase__poster img")].every(
          (image) => image.complete && image.naturalWidth > 0,
        ),
      null,
      { timeout: 15_000 },
    );
    const widthOf = () =>
      images.evaluateAll((nodes) =>
        nodes.map((node) => {
          const image = node as HTMLImageElement;
          return { width: image.naturalWidth, complete: image.complete };
        }),
      );
    // WebKit can swap a srcset after hydration; poll instead of sampling once.
    await expect
      .poll(async () => (await widthOf()).every((entry) => entry.complete && entry.width >= 380), {
        timeout: 15_000,
      })
      .toBe(true);
  });
});

test.describe("price filter", () => {
  test("closes with Escape and returns focus to its trigger", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/explore?q=glass");
    const trigger = page.getByRole("button", { name: /^(Preço|Price)/ }).first();
    await trigger.click();
    const panel = page.getByRole("group", { name: /^(Preço|Price)/ }).first();
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});

test.describe("fluid orb palette", () => {
  test("the sphere itself changes colour with the preset", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/library/item/effect-orbs");
    const orb = page.locator(".ddx-orb-core").first();
    await expect(orb).toBeVisible();
    const before = await orb.evaluate((node) => getComputedStyle(node).backgroundImage);
    await page.getByRole("button", { name: /Oceano|Ocean/ }).first().click();
    const after = await orb.evaluate((node) => getComputedStyle(node).backgroundImage);
    expect(after).not.toBe(before);
    // The rings changed before; the sphere is the part that has to move.
    await expect(orb).toBeVisible();
  });
});
