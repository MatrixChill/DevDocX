import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.setTimeout(120_000);

test("a Creative Board is built, exported and preserved entirely through the UI", async ({ page }) => {
  await page.goto("/favorites");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Nome da coleção").fill("Board UI 0.36");
  const create = page.getByRole("button", { name: "Criar" });
  await expect(create).toBeEnabled();
  await create.click();
  const collectionButton = page.locator(".saved-collection > button").filter({ hasText: "Board UI 0.36" }).first();
  await expect(collectionButton).toBeVisible();

  await page.goto("/design/typography");
  await page.locator(".ts-grid button").filter({ hasText: "Fraunces" }).first().click();
  await page.getByRole("button", { name: "Guardar: Fraunces" }).click();
  await expect(page.getByRole("button", { name: "Remover dos guardados: Fraunces" })).toBeVisible();

  await page.goto("/design/color");
  await page.locator(".cs-gallery button").filter({ hasText: "Cobalt Glass" }).first().click();
  await page.getByRole("button", { name: "Guardar: Cobalt Glass" }).click();

  await page.goto("/design/icons");
  await page.locator(".ics-grid button").first().click();
  await page.getByRole("button", { name: /^Guardar:/ }).first().click();

  await page.goto("/design/materials");
  await page.locator(".ms-card__main").filter({ hasText: "Liquid Glass" }).first().click();
  await page.getByRole("button", { name: /^Guardar:/ }).first().click();

  await page.goto("/design/textures");
  await page.locator(".tx-card").filter({ hasText: "Mármore" }).first().click();
  await page.locator(".tx-object-controls").getByRole("button", { name: "Cubo" }).click();
  await page.getByRole("button", { name: /^Guardar:/ }).first().click();

  await page.goto("/video");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const preset = page.getByRole("tab").first();
  await preset.click();
  await page.getByRole("button", { name: /^Guardar:/ }).first().click();

  await page.goto("/favorites");
  await expect(page.locator(".saved-list > li")).toHaveCount(6);
  const adds = page.locator('select[aria-label^="Adicionar à coleção:"]');
  await expect(adds).toHaveCount(6);
  for (let index = 0; index < 6; index += 1) {
    await adds.nth(index).selectOption({ label: "Board UI 0.36" });
  }

  await collectionButton.click();
  await expect(page.getByText("6 itens", { exact: true })).toBeVisible();
  await page.getByLabel("Nota do projeto").fill("Projeto de teste integral, criado pela interface.");
  await page.getByLabel("Tags (separadas por vírgulas)").fill("matrix, glass, editorial");
  await page.getByLabel("Tags (separadas por vírgulas)").blur();

  const downloads: Record<string, string> = {};
  for (const [name, label] of [["json", "JSON"], ["css", "CSS"], ["tokens", "Tokens JSON"], ["md", "Exportar .md"]] as const) {
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: label, exact: true }).click(),
    ]);
    const path = await download.path();
    expect(path, name).toBeTruthy();
    downloads[name] = readFileSync(path!, "utf8");
  }
  expect(JSON.parse(downloads.json!).items).toHaveLength(6);
  expect(downloads.css).toContain(":root");
  expect(downloads.tokens).toContain("devdocx-creative-board-tokens");
  expect(downloads.md).toContain("Projeto de teste integral");

  await page.getByRole("link", { name: /Planear a ideia/ }).click();
  await expect(page).toHaveURL(/\/vision\?idea=/);
  await page.getByRole("button", { name: "Construir a visão" }).click();
  await expect(page.getByRole("heading", { name: "Passos com prova" })).toBeVisible();

  await page.goto("/favorites");
  await page.locator(".saved-collection > button").filter({ hasText: "Board UI 0.36" }).first().click();
  await expect(page.getByText("6 itens", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Nota do projeto")).toHaveValue("Projeto de teste integral, criado pela interface.");
  await expect(page.getByLabel("Tags (separadas por vírgulas)")).toHaveValue("matrix, glass, editorial");
  await expect(page.locator(".saved-list > li")).toHaveCount(6);
});
