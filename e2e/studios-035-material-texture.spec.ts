import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.describe("Material Studio", () => {
  test("renders real thumbnails, edits a PBR value and keeps a preset", async ({ page }) => {
    await page.goto("/design/materials?material=gold");
    await page.getByRole("button", { name: "Ativar viewport 3D" }).click();
    await expect(page.locator(".ms-viewport[data-webgl-ready=true]")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator(".ms-card")).toHaveCount(18);
    await page.locator(".ms-gallery").scrollIntoViewIfNeeded();
    await expect(page.locator(".ms-card__thumb img")).toHaveCount(18, { timeout: 20_000 });

    const roughness = page.locator(".ms-field").filter({ hasText: "Rugosidade" }).locator("input");
    await roughness.fill("0.7");
    await expect(page.locator(".ms-field").filter({ hasText: "Rugosidade" }).locator("output")).toHaveText("0.70");

    await page.getByLabel("Nome do preset").fill("Ouro mate");
    await page.getByRole("button", { name: "Guardar preset" }).click();
    await expect(page.locator(".ms-preset").first()).toContainText("Ouro mate");
    await page.reload();
    await expect(page.locator(".ms-preset").first()).toContainText("Ouro mate");

    await page.locator(".ms-card__compare").nth(0).click();
    await page.locator(".ms-card__compare").nth(1).click();
    await expect(page.locator(".ms-compare__card")).toHaveCount(2);

    await page.getByRole("button", { name: /Guardar: Ouro/ }).click();
    await page.goto("/favorites");
    await expect(page.locator(".saved-page-wrap")).toContainText("Ouro");
    await expect(page.locator(".saved-page-wrap")).toContainText("Material Studio");
  });

  test("changes geometry and keeps the values in the exported JSON", async ({ page }) => {
    await page.goto("/design/materials?material=clear-glass");
    await page.getByRole("button", { name: "Ativar viewport 3D" }).click();
    await expect(page.locator(".ms-viewport[data-webgl-ready=true]")).toBeVisible({ timeout: 20_000 });
    await page.getByRole("button", { name: "Cubo" }).click();
    await page.locator(".ms-field").filter({ hasText: "Transmissão" }).locator("input").fill("0.5");
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: /Descarregar JSON/ }).click();
    const file = await downloaded;
    const content = await readFile((await file.path())!, "utf8");
    expect(content).toContain('"geometry": "box"');
    expect(content).toContain('"transmission": 0.5');
    expect(content).toContain("MeshPhysicalMaterial");
  });
});

test.describe("Texture Studio", () => {
  test("shows real maps, applies them and keeps tiling", async ({ page }) => {
    await page.goto("/design/textures?texture=marble-vein");
    await expect(page.locator(".tx-viewport[data-webgl-ready=true]")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator(".tx-card")).toHaveCount(13);
    await expect(page.locator(".tx-map-view img")).toHaveAttribute("src", /^data:image\/png/);

    await page.getByRole("tab", { name: "Altura" }).click();
    await expect(page.locator(".tx-map-view img")).toHaveAttribute("src", /^data:image\/png/);
    await page.getByRole("tab", { name: "Rugosidade" }).click();
    await expect(page.getByRole("tab", { name: "Rugosidade" })).toHaveAttribute("aria-selected", "true");

    const repeat = page.locator(".tx-field").filter({ hasText: "Repetição" }).locator("input");
    await repeat.fill("5");
    await expect(page.locator(".tx-field").filter({ hasText: "Repetição" }).locator("output")).toHaveText("5×");

    await page.getByRole("button", { name: /Guardar: Mármore/ }).click();
    await page.getByRole("button", { name: "Plano" }).click();
    await expect(page.locator(".tx-viewport[data-webgl-ready=true]")).toBeVisible({ timeout: 20_000 });

    await page.goto("/favorites");
    await expect(page.locator(".saved-page-wrap")).toContainText("Mármore");
    await expect(page.locator(".saved-page-wrap")).toContainText("Texture Studio");
  });
});

test.describe("Motion Studio presets", () => {
  for (const preset of ["holographic-title", "depth-transition", "hud-sequence", "liquid-logo"]) {
    test(`draws ${preset} on the canvas`, async ({ page }) => {
      await page.goto(`/video?preset=${preset}`);
      await expect(page.locator(`button[aria-pressed="true"]`).filter({ hasText: /./ }).first()).toBeVisible();
      await page.waitForTimeout(500);
      const painted = await page.evaluate(() => {
        const canvas = document.querySelector<HTMLCanvasElement>(".video-lab__canvas, canvas");
        if (!canvas) return 0;
        const context = canvas.getContext("2d");
        if (!context) return 0;
        const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let count = 0;
        for (let index = 0; index < data.length; index += 4 * 97) {
          if (data[index]! + data[index + 1]! + data[index + 2]! > 40) count += 1;
        }
        return count;
      });
      expect(painted).toBeGreaterThan(20);
    });
  }
});

test.describe("Creative Board handoff", () => {
  test("exports tokens, CSS and prompts with the real studio values", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      const now = new Date().toISOString();
      const base = { addedAt: now };
      const refs = [
        { ref: "font:fraunces", ...base },
        { ref: "icon:lucide-house", ...base },
        { ref: "material:liquid-glass", ...base },
        { ref: "texture:oak", ...base },
        { ref: "video:holographic-title", ...base },
      ];
      localStorage.setItem("ddx-saved-v1", JSON.stringify({
        version: 1,
        items: refs,
        collections: [{
          id: "c-aurora",
          name: "Aurora board",
          items: refs.map((entry) => entry.ref),
          note: "Identity with real values.",
          tags: ["aurora"],
          createdAt: now,
          updatedAt: now,
        }],
      }));
      localStorage.setItem("ddx-studio-selections-v1", JSON.stringify({
        version: 1,
        selections: {
          "font:fraunces": { font: "fraunces", family: "Fraunces", size: 72, weight: 640 },
          "icon:lucide-house": { set: "lucide", name: "house", size: 96, color: "#ff3366", stroke: 2 },
          "material:liquid-glass": { material: "liquid-glass", roughness: 0.07, transmission: 0.92, thickness: 1.2 },
          "texture:oak": { texture: "oak", repeat: 5, rotation: 45, scale: 1.1 },
          "video:holographic-title": { preset: "holographic-title", seconds: 4.4, ratio: "16:9" },
        },
      }));
    });
    await page.goto("/favorites");
    await page.getByRole("button", { name: /Aurora board/ }).click();
    await expect(page.getByRole("link", { name: /Planear a ideia/ })).toBeVisible();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Tokens JSON" }).click();
    const file = await download;
    const content = JSON.parse(await readFile((await file.path())!, "utf8"));
    expect(content.presets).toHaveLength(5);
    const material = content.presets.find((preset: { name: string }) => preset.name === "Liquid Glass");
    expect(material.values.roughness).toBe(0.07);
    expect(content.fonts).toContain("Fraunces");
  });
});

test.describe("Studio layout", () => {
  for (const width of [320, 390, 768]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ["/design/materials", "/design/textures", "/video"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
      }
    });
  }
});
