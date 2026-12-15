import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test.setTimeout(90_000);

test("a software board collects every new domain and generates a plan through the UI", async ({ page }) => {
  await page.goto("/favorites");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("Nome da coleção").fill("Software UI 0.36");
  const create = page.getByRole("button", { name: "Criar" });
  await expect(create).toBeEnabled();
  await create.click();
  const collection = page.locator(".saved-collection > button").filter({ hasText: "Software UI 0.36" }).first();
  await expect(collection).toBeVisible();

  for (const route of ["/feed", "/packages", "/open-source", "/challenges", "/career", "/documentation"]) {
    await page.goto(route);
    await page.getByRole("button", { name: /^Guardar:/ }).first().click();
  }

  await page.goto("/favorites");
  await expect(page.locator(".saved-list > li")).toHaveCount(6);
  const adds = page.locator('select[aria-label^="Adicionar à coleção:"]');
  for (let index = 0; index < 6; index += 1) {
    await adds.nth(index).selectOption({ label: "Software UI 0.36" });
  }
  await collection.click();
  await expect(page.getByText("6 itens", { exact: true })).toBeVisible();
  await page.getByLabel("Nota do projeto").fill("Software com APIs, SDKs, serviços, skills, MCPs e prompts.");
  await page.getByLabel("Nota do projeto").blur();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "JSON", exact: true }).click(),
  ]);
  const path = await download.path();
  const json = JSON.parse(readFileSync(path!, "utf8"));
  expect(json.items).toHaveLength(6);
  expect(json.note).toContain("APIs");
  expect(JSON.stringify(json)).toMatch(/feed|package|repo|challenge|career|doc/);

  await page.getByRole("link", { name: /Planear a ideia/ }).click();
  await page.getByRole("button", { name: "Construir a visão" }).click();
  await expect(page.getByRole("heading", { name: "Passos com prova" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Skills verificadas" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Prompts" })).toBeVisible();

  await page.goto("/environment?project=api&language=typescript&framework=none&agent=claude-code&goal=launch&autonomy=balanced&security=strict&tests=e2e");
  await page.getByLabel("API opcional").selectOption({ index: 1 });
  await page.getByLabel("SDK opcional").selectOption({ index: 1 });
  await page.getByLabel("Serviço opcional").selectOption({ index: 1 });
  await page.getByRole("button", { name: "Gerar ambiente" }).click();
  await expect(page.getByRole("heading", { name: "Extras escolhidos" })).toBeVisible();
  await expect(page.getByText("Ficheiros de configuração confirmados")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Prompt para o agente" })).toBeVisible();
});
