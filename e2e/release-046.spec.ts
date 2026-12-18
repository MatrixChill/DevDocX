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

test.describe("creative showcase posters", () => {
  test("each card freezes its own demonstration, not a shared star", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

    const cards = page.locator("[data-showcase-card]");
    await expect(cards).toHaveCount(8);
    await page.locator(".showcase").scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll<HTMLImageElement>(".showcase__poster img")].every(
          (image) => image.complete && image.naturalWidth > 0,
        ),
      null,
      { timeout: 15_000 },
    );

    const posterState = () =>
      page.locator(".showcase__poster").evaluateAll((nodes) =>
        nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          const image = node.querySelector("img");
          return {
            poster: node.getAttribute("data-poster"),
            src: node.querySelector("[data-poster-src]")?.getAttribute("data-poster-src") ?? null,
            loaded: image && image.complete ? image.naturalWidth : 0,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            glyph: node.textContent?.includes("✦") ?? false,
          };
        }),
      );
    await expect.poll(async () => (await posterState()).every((entry) => entry.loaded >= 380), { timeout: 15_000 }).toBe(true);
    const posters = await posterState();

    expect(posters).toHaveLength(8);
    // A poster is a real drawing, not a star or a monogram.
    expect(posters.every((entry) => entry.glyph === false)).toBe(true);
    expect(posters.every((entry) => entry.width > 180 && entry.height > 140)).toBe(true);
    // 0.47 serves a captured still of the card's own demonstration.
    expect(posters.every((entry) => entry.loaded >= 380)).toBe(true);
    expect(new Set(posters.map((entry) => entry.poster)).size).toBe(8);
    expect(new Set(posters.map((entry) => entry.src)).size).toBe(8);

    const running = page.locator(".showcase__engine");
    // Posters never mount an engine: they are CSS stills.
    expect(await running.count()).toBe(0);
  });
});

test.describe("build my vision", () => {
  test("follows an antivirus description instead of the old web stack", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto(
      "/vision?idea=" +
        encodeURIComponent("Um antivírus educativo para Windows que analisa ficheiros e mostra o risco") +
        "&project=web",
    );

    await expect(page.getByRole("link", { name: "YARA", exact: true }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: "ClamAV", exact: true }).first()).toBeVisible();
    await expect(page.getByText("SvelteKit", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Angular", { exact: true })).toHaveCount(0);

    // The explicit choice is kept and the contradiction is explained, not hidden.
    await expect(page.getByText(/Esta descrição parece um projeto do tipo/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Usar este tipo de projeto/ })).toBeVisible();

    await expect(page.getByRole("heading", { name: "Arquitetura" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Cuidados de segurança" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Como validar" })).toBeVisible();
  });

  test("keeps the catalogue stack for a plain website brief", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/vision?idea=" + encodeURIComponent("Um website simples para uma padaria") + "&project=web");
    await expect(page.getByText(/Esta descrição parece/)).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Stack", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Arquitetura" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Next.js", exact: true }).first()).toBeVisible();
  });
});

test.describe("homepage preview geometry", () => {
  test("no demo collapses to a zero or content-sized box inside its frame", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    // Previews mount when they approach the viewport; scroll to the library
    // section so the geometry below measures mounted demos.
    await page.locator(".home-library").scrollIntoViewIfNeeded();
    await expect.poll(() => page.locator(".library-card__preview-demo .ddx-demo").count(), { timeout: 15_000 }).toBeGreaterThan(0);

    const geometry = await page.locator(".library-card__preview-demo").evaluateAll((nodes) =>
      nodes
        .map((node) => {
          const art = node.parentElement?.getBoundingClientRect();
          const wrap = node.getBoundingClientRect();
          const demo = node.querySelector(".ddx-demo")?.getBoundingClientRect();
          if (!art || !demo) return null;
          return {
            art: Math.round(art.width * art.height),
            wrap: Math.round(wrap.width * wrap.height),
            demo: Math.round(demo.width * demo.height),
          };
        })
        .filter((entry): entry is { art: number; wrap: number; demo: number } => Boolean(entry)),
    );

    expect(geometry.length).toBeGreaterThan(0);
    for (const entry of geometry) {
      expect(entry.wrap).toBeGreaterThan(0);
      expect(entry.demo / entry.art).toBeGreaterThan(0.9);
    }
  });
});

test.describe("library preview geometry", () => {
  test("a live preview fills its card stage instead of shrinking inside it", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/library");
    await expect(page.locator("html")).toHaveAttribute("data-library", "ready");

    const geometry = await page.locator(".library-card__media").evaluateAll((nodes) =>
      nodes
        .map((node) => {
          const demo = node.querySelector(".ddx-demo");
          if (!demo) return null;
          const media = node.getBoundingClientRect();
          const inner = demo.getBoundingClientRect();
          return {
            media: Math.round(media.width * media.height),
            inner: Math.round(inner.width * inner.height),
          };
        })
        .filter((entry): entry is { media: number; inner: number } => Boolean(entry)),
    );

    expect(geometry.length).toBeGreaterThan(0);
    for (const entry of geometry) {
      // The stage is at least 90% painted by the demo it owns.
      expect(entry.inner / entry.media).toBeGreaterThan(0.9);
    }
  });
});
