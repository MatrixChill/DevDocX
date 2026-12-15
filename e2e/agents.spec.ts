import { expect, test } from "@playwright/test";

test.describe("agent configurator", () => {
  test("recommends from the catalogue and switches configuration files", async ({ page }) => {
    await page.goto("/agents");

    await expect(page.getByRole("heading", { level: 1 })).toContainText(/agente|agent/i);
    await expect(page.getByText(/Skills/i).first()).toBeVisible();

    const agent = page.getByLabel(/^Agente$|^Agent$/);
    await agent.selectOption("codex");
    await expect(page.getByRole("button", { name: "AGENTS.md" })).toBeVisible();

    await page.getByRole("button", { name: ".codex/config.toml" }).click();
    await expect(page.locator("pre")).toContainText("mcp_servers");

    await agent.selectOption("claude-code");
    await page.getByRole("button", { name: ".mcp.json" }).click();
    await expect(page.locator("pre")).toContainText("mcpServers");
  });

  test("keeps the chosen filters and saves to the workspace", async ({ page }) => {
    await page.goto("/agents");
    await page.getByLabel(/^Linguagem$|^Language$/).selectOption("rust");
    await page.getByRole("button", { name: /Guardar no Workspace|Save to Workspace/ }).click();
    await expect(page.getByText(/Abrir o Workspace|Open Workspace/)).toBeVisible();

    await page.goto("/workspace");
    await expect(page.getByText("Norte Studio")).toBeVisible();
  });
});
