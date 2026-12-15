import { expect, test, type Page } from "@playwright/test";

/**
 * These assertions observe the browser's real View Transition, not just the
 * destination URL. Chromium is the only engine in this suite whose version
 * exposes both the v2 object form and the transition-types set reliably; the
 * product keeps its instant fallback everywhere else.
 */

type VtWindow = Window & {
  __ddxVT?: { types: string[]; names: string[]; pseudos: string[]; seen: boolean };
};

type ActiveVtDocument = Document & {
  activeViewTransition?: { types: Iterable<string> };
};

async function watchViewTransition(page: Page) {
  await page.evaluate(() => {
    const target = window as VtWindow;
    target.__ddxVT = { types: [], names: [], pseudos: [], seen: false };
    const started = performance.now();
    const tick = () => {
      const active = (document as ActiveVtDocument).activeViewTransition;
      if (active) {
        const types = [...active.types].filter(Boolean);
        const names = [...document.querySelectorAll("*")]
          .map((element) => getComputedStyle(element).viewTransitionName)
          .filter((name) => name && name !== "none");
        const all = document.getAnimations.bind(document) as (options?: { subtree?: boolean }) => Animation[];
        const pseudos = all({ subtree: true })
          .map((animation) => (animation.effect as (AnimationEffect & { pseudoElement?: string }) | null)?.pseudoElement)
          .filter((name): name is string => Boolean(name?.includes("view-transition")));
        if (types.length) target.__ddxVT!.types = types;
        if (names.some((name) => name.startsWith("resource-"))) target.__ddxVT!.names = names;
        if (pseudos.length) target.__ddxVT!.pseudos = pseudos;
        target.__ddxVT!.seen = true;
      }
      if (
        performance.now() - started < 3_000 &&
        !(
          target.__ddxVT!.types.length &&
          target.__ddxVT!.pseudos.some((name) => name.includes("resource-card-"))
        )
      ) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  });
}

async function waitForHydration(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

async function vtSupport(page: Page) {
  return page.evaluate(
    () =>
      typeof document.startViewTransition === "function" &&
      CSS.supports("view-transition-name: none") &&
      "activeViewTransition" in document,
  );
}

async function computedTransitionNames(page: Page) {
  return page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll("*")]
        .map((element) => getComputedStyle(element).viewTransitionName)
        .filter((name) => name && name !== "none"),
    ),
  ]);
}

test.describe("view transitions", () => {
  test.beforeEach(async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "View Transition introspection needs Chromium");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  });

  test("the card, logo and title share a unique resource morph", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await expect(page.locator(".home-bento a.home-feature").first()).toBeVisible();
    if (!(await vtSupport(page))) test.skip(true, "browser has no View Transition API");

    const card = page.locator(".home-bento a.home-feature").first();
    const href = await card.getAttribute("href");
    expect(href).toMatch(/^\/resources\/[a-z0-9-]+$/);
    const slug = href!.split("/").pop()!;

    await watchViewTransition(page);
    await card.click();

    await page.waitForFunction(
      (resourceSlug) =>
        (window as VtWindow).__ddxVT?.names.includes(`resource-card-${resourceSlug}`),
      slug,
      { timeout: 3_000 },
    );
    await page.waitForFunction(
      (resourceSlug) =>
        (window as VtWindow).__ddxVT?.pseudos.some((name) =>
          name.includes(`resource-card-${resourceSlug}`),
        ),
      slug,
      { timeout: 3_000 },
    );
    const snapshot = await page.evaluate(() => (window as VtWindow).__ddxVT);
    expect(snapshot?.types).toContain("resource-open");
    expect(snapshot?.names).toEqual(expect.arrayContaining([
      `resource-card-${slug}`,
      `resource-logo-${slug}`,
      `resource-title-${slug}`,
    ]));
    expect(new Set(snapshot?.names).size).toBe(snapshot?.names.length);
    expect(snapshot?.pseudos.some((name) => name.includes("resource-card"))).toBe(true);

    await expect(page).toHaveURL(new RegExp(`/resources/${slug}$`));
    await expect(page.getByRole("heading", { level: 1, name: /.+/ })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("H1");
    await expect(page.locator(".route-veil")).toHaveCount(0);
  });

  test("a section change keeps the header and uses the lateral context transition", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);
    if (!(await vtSupport(page))) test.skip(true, "browser has no View Transition API");
    await watchViewTransition(page);
    await page.locator('.app-rail a[href="/design"]').click();

    await page.waitForFunction(() => Boolean((window as VtWindow).__ddxVT?.types.length));
    const types = await page.evaluate(() => (window as VtWindow).__ddxVT?.types ?? []);
    expect(types).toEqual(expect.arrayContaining(["section-change", "section-forward"]));
    await expect(page).toHaveURL(/\/design$/);
    await expect(page.locator(".app-header")).toBeVisible();
    await expect(page.locator(".context-bar")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.activeElement?.tagName)).toBe("H1");
    const names = await computedTransitionNames(page);
    expect(new Set(names).size).toBe(names.length);
  });

  test("search result carries the selected resource into its page", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);
    if (!(await vtSupport(page))) test.skip(true, "browser has no View Transition API");
    await page.keyboard.press("Control+K");
    const search = page.getByRole("textbox", { name: "Pesquisar", exact: true });
    await search.fill("figma");
    const palette = page.getByRole("dialog", { name: "Pesquisa universal" });
    // The unified palette labels direct catalogue rows in Portuguese, and the
    // catalogue Figma row is the first result, so the preview is already on it.
    await expect(palette.getByText("Correspondências no catálogo", { exact: true })).toBeVisible();
    const open = palette.locator(".palette-preview").getByRole("link", { name: "Abrir ficha" });
    await expect(open).toBeVisible();
    await watchViewTransition(page);
    await open.press("Enter");

    await page.waitForFunction(() => Boolean((window as VtWindow).__ddxVT?.types.length));
    await page.waitForFunction(() =>
      Boolean(
        (window as VtWindow).__ddxVT?.pseudos.some((name) => name.includes("resource-card-figma")),
      ),
    );
    const snapshot = await page.evaluate(() => (window as VtWindow).__ddxVT);
    expect(snapshot?.types).toEqual(expect.arrayContaining(["search-result", "resource-open"]));
    await expect(page).toHaveURL(/\/resources\/figma$/);
    expect(snapshot?.pseudos).toEqual(
      expect.arrayContaining([
        expect.stringContaining("resource-card-figma"),
        expect.stringContaining("resource-logo-figma"),
      ]),
    );
  });

  test("returning to the catalogue restores the exact scroll offset", async ({ page }) => {
    await page.goto("/explore?q=react", { waitUntil: "networkidle" });
    await waitForHydration(page);
    const card = page.locator('a[href^="/resources/"]').first();
    await expect(card).toBeVisible();
    await page.evaluate(() => window.scrollTo({ top: 700, behavior: "instant" }));
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(100);

    // This case is about scroll restoration, not pointer hit-testing: perform
    // the click in place so the measured offset is the one being returned to.
    await card.evaluate((element) => (element as HTMLElement).click());
    await expect(page).toHaveURL(/\/resources\/[a-z0-9-]+$/);
    await page.getByRole("link", { name: "Voltar ao catálogo" }).click();
    await expect(page).toHaveURL(/\/explore\?q=react$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before - 120);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(before + 120);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("consecutive area changes leave no stuck overlay and back works", async ({ page }) => {
    await page.goto("/explore", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await page.locator('.app-rail a[href="/design"]').click();
    await page.waitForURL(/\/design$/);
    await page.locator('.app-rail a[href="/vision"]').click();
    await expect(page).toHaveURL(/\/vision$/);
    await page.waitForTimeout(900);
    await expect(page.locator("[data-testid=matrix-morph]")).toHaveCount(0);
    await expect(page.locator(".route-veil")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/design$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("reduced motion wins over the full graphics level", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await expect(page.locator("canvas.spatial-canvas")).toHaveCount(0);
    await expect(page.locator(".spatial-poster")).toBeVisible();
    const card = page.locator(".home-bento a.home-feature").first();
    await card.click();
    await expect(page).toHaveURL(/\/resources\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const durations = await page.evaluate(() => {
      const all = document.getAnimations.bind(document) as (options?: { subtree?: boolean }) => Animation[];
      return all({ subtree: true })
        .filter((animation) =>
          (animation.effect as (AnimationEffect & { pseudoElement?: string }) | null)?.pseudoElement?.includes(
            "view-transition",
          ),
        )
        .map((animation) => Number(animation.effect?.getTiming().duration ?? 0));
    });
    for (const duration of durations) expect(duration).toBeLessThanOrEqual(1);
  });

  test("without the API navigation remains instant and complete", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined });
    });
    await page.goto("/", { waitUntil: "networkidle" });
    await waitForHydration(page);
    await page.locator(".home-bento a.home-feature").first().click();
    await expect(page).toHaveURL(/\/resources\/[a-z0-9-]+$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".route-veil")).toHaveCount(0);
  });
});
