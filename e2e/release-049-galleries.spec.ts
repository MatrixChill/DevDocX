import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const FIXTURE_DIR = resolve("e2e/fixtures/references");

async function waitHydrated(page: Page) {
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
}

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

test.describe("platform galleries", () => {
  test("lists twenty platform galleries and opens one with categories", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/design/platforms");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("galeria própria");
    await expect(page.locator('a[href^="/design/platforms/"]')).toHaveCount(20);
    await page.getByRole("link", { name: /shadcn\/ui/ }).first().click();
    await expect(page).toHaveURL(/\/design\/platforms\/shadcn-ui/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("shadcn/ui");
    await expect(page.getByRole("button", { name: /Todos \(17\)/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Interação \(\d+\)/ })).toBeVisible();
    await expect(page.getByText("17/17 itens")).toBeVisible();
  });

  test("selects an experience, its controls change the result, and the shared store keeps it after reload", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/design/platforms/shadcn-ui");
    await page.getByRole("button", { name: /Diálogo com foco preso/ }).first().click();
    const aside = page.locator('aside[aria-label="Item selecionado"]');
    await expect(aside.getByRole("heading", { name: "Diálogo com foco preso" })).toBeVisible();
    await expect(aside.getByText("3 campos").or(aside.getByText("2 campos"))).toBeVisible();
    const preview = page.locator('[data-experience-engine="dialog-focus"]');
    await expect(preview).toBeVisible();
    const accent = aside.getByLabel("Cor de destaque");
    await accent.fill("#336699");
    await expect(aside.getByText("#336699").first()).toBeVisible();
    expect(await preview.evaluate((node) => getComputedStyle(node).getPropertyValue("--accent").trim())).toBe("#336699");
    const density = aside.getByRole("slider", { name: /Densidade/ });
    await density.fill("3");
    await expect(aside.getByText("3 campos").first()).toBeVisible();
    await aside.getByRole("button", { name: "Abrir diálogo" }).click();
    const dialog = page.getByRole("dialog", { name: "Renomear projeto" });
    await expect(dialog.getByRole("textbox")).toHaveCount(3);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await aside.getByRole("button", { name: "Guardar configuração", exact: true }).click();
    await expect(aside.getByRole("button", { name: "Guardado localmente", exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: /Guardados \(1\)/ })).toBeVisible();
    const stored = await page.evaluate(() => ({
      saved: localStorage.getItem("ddx-saved-v1"),
      legacy: localStorage.getItem("ddx-gallery-saved-v1"),
    }));
    expect(stored.legacy).toBeNull();
    const parsed = JSON.parse(stored.saved ?? "{}");
    expect(parsed.gallery["shadcn-ui-x-dialog-focus"]).toMatchObject({ accent: "#336699", density: 3 });
    expect(parsed.items.some((entry: { ref: string }) => entry.ref === "gallery:shadcn-ui-x-dialog-focus")).toBe(true);

    await page.reload();
    await expect(page.getByRole("button", { name: /Guardados \(1\)/ })).toBeVisible({ timeout: 5000 });
    await page.getByRole("button", { name: /Guardados \(1\)/ }).click();
    await page.getByRole("button", { name: /Diálogo com foco preso/ }).first().click();
    await expect(aside.getByLabel("Cor de destaque")).toHaveValue("#336699");
    await expect(page.locator('[data-experience-engine="dialog-focus"]')).toBeVisible();
    await expect(aside.getByRole("button", { name: "Guardado localmente", exact: true })).toBeVisible();
  });

  test("keeps the saved configuration in Favorites and adds it to a board", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/favorites");
    await waitHydrated(page);
    await page.getByRole("textbox", { name: "Nome da coleção" }).fill("Experiências");
    await expect(page.getByRole("button", { name: "Criar", exact: true })).toBeEnabled();
    await page.getByRole("button", { name: "Criar", exact: true }).click();
    await expect(page.locator(".saved-collection").filter({ hasText: "Experiências" })).toBeVisible();

    await page.goto("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    await waitHydrated(page);
    const aside = page.locator('aside[aria-label="Item selecionado"]');
    await aside.getByLabel("Cor de destaque").fill("#336699");
    await expect(aside.getByText("#336699").first()).toBeVisible();
    await aside.getByRole("button", { name: "Guardar configuração", exact: true }).click();
    await expect(aside.getByRole("button", { name: "Guardado localmente", exact: true })).toBeVisible();
    await aside.getByLabel("Coleção ou board").selectOption({ label: "Experiências" });
    await aside.getByRole("button", { name: "Adicionar ao board" }).click();
    await expect(page.getByRole("status")).toContainText("Adicionado a “Experiências”");

    await page.goto("/favorites");
    await waitHydrated(page);
    await expect(page.getByRole("link", { name: /Diálogo com foco preso/ }).first()).toBeVisible();
    await expect(page.locator(".saved-card, .saved-row, article").filter({ hasText: "#336699" }).first()).toBeVisible();
    await page.locator(".saved-collection").filter({ hasText: "Experiências" }).locator("button").first().click();
    await expect(page.locator(".saved-board")).toBeVisible();
    await expect(page.locator(".saved-board")).toContainText("1 item");
    await expect(page.locator(".saved-row").filter({ hasText: "Diálogo com foco preso" })).toContainText("#336699");
  });

  test("finds the experience from the Command Palette and opens the gallery deep link", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await page.getByRole("button", { name: /Pesquisar, perguntar ou descrever/ }).click();
    await page.getByRole("textbox", { name: "Pesquisar", exact: true }).fill("diálogo com foco preso");
    const palette = page.getByRole("dialog", { name: "Pesquisa universal" });
    await expect(palette.getByText("Galerias por plataforma")).toBeVisible();
    await palette.getByRole("link", { name: /Diálogo com foco preso/ }).first().click();
    await expect(page).toHaveURL(/\/design\/platforms\/shadcn-ui\?item=shadcn-ui-x-dialog-focus/);
    await expect(page.locator('aside[aria-label="Item selecionado"] h2')).toContainText("Diálogo com foco preso");
  });

  test("preserves saved items and boards created by the previous public version", async ({ page }) => {
    await skipOnboarding(page);
    await page.addInitScript(() => {
      if (localStorage.getItem("ddx-e2e-seeded")) return;
      localStorage.setItem("ddx-e2e-seeded", "1");
      localStorage.setItem(
        "ddx-saved-v1",
        JSON.stringify({
          version: 1,
          items: [{ ref: "resource:react", addedAt: "2026-12-15T10:00:00.000Z" }],
          collections: [
            {
              id: "c-old",
              name: "Coleção 0.69",
              items: ["resource:react"],
              note: "nota antiga",
              tags: ["beta"],
              createdAt: "2026-12-15T10:00:00.000Z",
              updatedAt: "2026-12-15T10:00:00.000Z",
            },
          ],
        }),
      );
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/favorites");
    await waitHydrated(page);
    await expect(page.locator(".saved-collection").filter({ hasText: "Coleção 0.69" })).toBeVisible();
    await expect(page.locator('a[href="/resources/react"]').first()).toBeVisible();
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("ddx-saved-v1") ?? "{}"));
    expect(stored.collections[0]).toMatchObject({ id: "c-old", name: "Coleção 0.69", note: "nota antiga", tags: ["beta"] });
    expect(stored.items.map((entry: { ref: string }) => entry.ref)).toContain("resource:react");
    expect(errors).toEqual([]);
  });

  test("migrates legacy ddx-favorites without deleting the old key", async ({ page }) => {
    await skipOnboarding(page);
    await page.addInitScript(() => {
      localStorage.setItem("ddx-favorites", JSON.stringify(["react", "figma"]));
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/favorites");
    await waitHydrated(page);
    await expect(page.locator('a[href="/resources/react"]').first()).toBeVisible();
    const stored = await page.evaluate(() => ({
      saved: JSON.parse(localStorage.getItem("ddx-saved-v1") ?? "{}"),
      legacy: localStorage.getItem("ddx-favorites"),
    }));
    expect(stored.saved.items.map((entry: { ref: string }) => entry.ref)).toEqual([
      "resource:react",
      "resource:figma",
    ]);
    expect(stored.legacy).toContain("react");
    expect(errors).toEqual([]);
  });

  test("exports the experience as a standalone HTML file that renders outside DevDocX", async ({ page }, testInfo) => {
    await skipOnboarding(page);
    await page.goto("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    await waitHydrated(page);
    await page.locator('aside[aria-label="Item selecionado"]').getByRole("button", { name: "Compor no Creative Mixer" }).click();
    await expect(page).toHaveURL(/\/mixer\?recipe=/);
    await waitHydrated(page);
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: "HTML", exact: true }).click(),
    ]);
    const target = testInfo.outputPath("experience-export.html");
    await download.saveAs(target);
    const html = readFileSync(target, "utf8");
    expect(html.toLowerCase().startsWith("<!doctype html>")).toBe(true);
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/(?:src|href)=["']https?:/i);
    expect(html).not.toMatch(/url\(\s*["']?https?:/i);
    expect(html).not.toMatch(/@import/i);
    expect(html).toContain("--mx-accent:");

    // Offline proves the file has no hidden network dependency: a request would fail.
    await page.context().setOffline(true);
    try {
      await page.goto(pathToFileURL(target).href);
      await expect(page.locator(".stage")).toBeVisible();
      await expect(page.locator(".stage h1")).toContainText("Diálogo com foco preso");
    } finally {
      await page.context().setOffline(false);
    }
  });

  test("opens a deep link, composes an editable Mixer recipe and adds the item to the Workspace", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    const aside = page.locator('aside[aria-label="Item selecionado"]');
    await expect(aside.getByRole("heading", { name: "Diálogo com foco preso" })).toBeVisible();
    await expect(page.locator('[data-experience-engine="dialog-focus"]')).toBeVisible();

    await aside.getByRole("button", { name: "Compor no Creative Mixer" }).click();
    await expect(page).toHaveURL(/\/mixer\?recipe=/);
    await expect(page.getByLabel("Nome")).toHaveValue(/shadcn\/ui · Diálogo com foco preso/);
    await expect(page.locator(".mx-stage")).toBeVisible();

    await page.goto("/design/platforms/shadcn-ui?item=shadcn-ui-x-dialog-focus");
    await page.locator('aside[aria-label="Item selecionado"]').getByRole("button", { name: "Adicionar ao Workspace" }).click();
    await expect(page.getByRole("status")).toContainText("Adicionado a um projeto do Workspace");
    const workspace = await page.evaluate(() => localStorage.getItem("ddx-workspace-v1"));
    expect(workspace).toBeTruthy();
  });
});

test.describe("reference image analysis", () => {
  test("reads a local image and shows measured palette, estimates and components", async ({ page }) => {
    await skipOnboarding(page);
    const png = await sharp({
      create: { width: 64, height: 64, channels: 3, background: { r: 16, g: 16, b: 18 } },
    })
      .png()
      .toBuffer();
    await page.goto("/design/reference");
    await waitHydrated(page);
    await page.locator('input[type="file"]').setInputFiles({ name: "referencia.png", mimeType: "image/png", buffer: png });
    await expect(page.getByText("Paleta medida")).toBeVisible();
    await expect(page.getByText("#101012").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Terminal UI" })).toBeVisible();
    await expect(page.getByText("3. Tipografias semelhantes")).toBeVisible();
    await expect(page.getByText("4. Efeitos e materiais")).toBeVisible();
    await expect(page.getByText("6. Componentes equivalentes na biblioteca")).toBeVisible();
    await expect(page.getByText("5. Sugestões de implementação")).toBeVisible();
    await expect(page.getByRole("button", { name: /Compor versão editável no Creative Mixer/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Copiar prompt de implementação/ })).toBeVisible();
  });

  test("analyses an image without uploading its bytes or sending data to another service", async ({ page }) => {
    await skipOnboarding(page);
    const png = await sharp({
      create: { width: 96, height: 64, channels: 3, background: { r: 34, g: 120, b: 200 } },
    })
      .png()
      .toBuffer();
    const marker = png.toString("base64").slice(0, 48);
    await page.goto("/design/reference");
    await waitHydrated(page);
    const sent: Array<{ method: string; url: string; reason: string }> = [];
    page.on("request", (request) => {
      const body = request.postData() ?? "";
      if (request.method() !== "GET") {
        sent.push({ method: request.method(), url: request.url(), reason: "non-GET" });
      } else if (body.includes(marker)) {
        sent.push({ method: request.method(), url: request.url(), reason: "image-bytes" });
      }
    });
    await page.locator('input[type="file"]').setInputFiles({ name: "local-only.png", mimeType: "image/png", buffer: png });
    await expect(page.getByText("Paleta medida", { exact: true })).toBeVisible();
    await page.waitForTimeout(500);
    expect(sent).toEqual([]);
  });

  test("changes style, recommendations and demo links across eight different references", async ({ page }) => {
    test.setTimeout(60_000);
    await skipOnboarding(page);
    const fixtures: Array<[string, string]> = [
      ["dashboard.png", "Bento Grid"],
      ["minimal.png", "Minimalismo"],
      ["cyberpunk.png", "Cyberpunk"],
      ["liquid-glass.png", "Liquid Glass"],
      ["brutalism.png", "Brutalismo"],
      ["mobile.png", "Estética Apple"],
      ["portfolio.png", "Editorial"],
      ["spatial-3d.png", "Spatial UI"],
    ];
    const seenStyles = new Set<string>();
    const seenDemos = new Set<string>();
    await page.goto("/design/reference");
    for (const [file, expected] of fixtures) {
      await page.locator('input[type="file"]').setInputFiles(resolve(FIXTURE_DIR, file));
      await expect(page.getByRole("heading", { name: expected, exact: true }), file).toBeVisible();
      await expect(page.getByText("Paleta medida", { exact: true }), file).toBeVisible();
      seenStyles.add(expected);
      const hrefs = await page.locator('a', { hasText: "Abrir demonstração ao vivo" }).evaluateAll((links) =>
        links.map((link) => link.getAttribute("href") ?? ""),
      );
      expect(hrefs.length, file).toBeGreaterThan(0);
      expect(hrefs.every((href) => /^\/design\/platforms\/[a-z0-9-]+\?item=/.test(href)), file).toBe(true);
      seenDemos.add(hrefs.sort().join("|"));
    }
    expect(seenStyles.size).toBe(8);
    expect(seenDemos.size).toBeGreaterThanOrEqual(6);
  });

  test("opens a recommended demo directly and turns a reference into an editable Mixer composition", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/design/reference");
    await page.locator('input[type="file"]').setInputFiles(resolve(FIXTURE_DIR, "liquid-glass.png"));
    await expect(page.getByRole("heading", { name: "Liquid Glass", exact: true })).toBeVisible();
    const demo = page.locator('a', { hasText: "Abrir demonstração ao vivo" }).first();
    const href = await demo.getAttribute("href");
    expect(href).toMatch(/^\/design\/platforms\/[a-z0-9-]+\?item=/);
    await demo.click();
    await expect(page).toHaveURL(new RegExp(href!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    await expect(page.locator('aside[aria-label="Item selecionado"] h2')).toBeVisible();

    await page.goto("/design/reference");
    await waitHydrated(page);
    await page.locator('input[type="file"]').setInputFiles(resolve(FIXTURE_DIR, "dashboard.png"));
    await expect(page.getByRole("heading", { name: "Bento Grid", exact: true })).toBeVisible();
    await page.getByRole("button", { name: /Compor versão editável no Creative Mixer/ }).click();
    await expect(page).toHaveURL(/\/mixer\?recipe=/);
    await expect(page.getByLabel("Nome")).toHaveValue(/Referência · Bento Grid/);
    await expect(page.locator(".mx-stage")).toBeVisible();
    await page.getByRole("button", { name: /^Cenário:/ }).click();
    await expect(page.getByRole("option", { name: /Dashboard/ })).toBeVisible();
  });
});

test.describe("AI lab progression and robustness", () => {
  test("shows nine progressive challenges and updates the robustness count", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/security/ai");
    const lab = page.getByRole("group", { name: "Desafios controlados" });
    await expect(lab.getByRole("button")).toHaveCount(9);
    await expect(lab.getByRole("button", { name: /Memória envenenada/ })).toContainText("Avançado");
    await expect(page.getByText(/0\/27 tentativas protegidas/)).toBeVisible();
    await page.getByRole("button", { name: /Código do laboratório/ }).click();
    await page.getByRole("button", { name: "Ativar necessárias" }).click();
    await expect(page.getByText(/12\/27 tentativas protegidas/)).toBeVisible();
    await expect(page.getByText(/44%/).first()).toBeVisible();
  });
});

test.describe("discovery actions disclosure", () => {
  test("keeps two primary actions visible and eight more behind a disclosure", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/effects/liquid-glass");
    const section = page.locator('section[aria-labelledby="discovery-actions-title"]');
    await expect(section).toBeVisible();
    const primary = section.locator("ul").first().getByRole("link");
    await expect(primary).toHaveCount(2);
    const details = section.locator("details");
    await expect(details).not.toHaveAttribute("open", "");
    await expect(details.locator("summary")).toContainText("Mais ações de descoberta (8)");
    await details.locator("summary").click();
    await expect(details).toHaveAttribute("open", "");
    await expect(details.getByRole("link")).toHaveCount(8);
    await expect(details.getByRole("link", { name: /Explicar como se fosse principiante/ })).toHaveAttribute("href", "/glossary");
  });

  test("English locale renders the same disclosure without Portuguese labels", async ({ page }) => {
    await skipOnboarding(page);
    await page.context().addCookies([{ name: "ddx-locale", value: "en", url: "http://127.0.0.1" }]);
    await page.goto("/design/platforms/motion");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Motion");
    await expect(page.getByRole("button", { name: "All (5)" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Spring layout/ }).first()).toBeVisible();
    await page.getByRole("button", { name: /Spring layout/ }).first().click();
    await expect(page.locator('[data-experience-engine="spring-layout"]')).toBeVisible();
    await expect(page.locator('[data-experience-engine="spring-layout"]')).toContainText(/Spring layout · [\d.]+×/);
    await expect(page.getByRole("button", { name: /Todos/ })).toHaveCount(0);
  });
});
