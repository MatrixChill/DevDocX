import { test, expect, type Page } from "@playwright/test";

/**
 * D19: an assistant answer becomes a project only after the visitor reviews it.
 *
 * The flow must work without an AI provider: the local search and the architect
 * plan already carry the data, so a 503 from /api/chat is not a failure here.
 */
async function ask(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* storage may be blocked */
    }
  });
  await page.goto("/assistant");
  // Real key events, not a programmatic fill: WebKit can fill the textarea
  // before React hydrates, and then the controlled value resets and the send
  // button stays disabled.
  const field = page.getByRole("textbox", { name: "Mensagem para o assistente" });
  await field.click();
  await field.pressSequentially("quero criar um website para a minha banda", { delay: 10 });
  const send = page.getByRole("button", { name: "Enviar" });
  await expect(send).toBeEnabled({ timeout: 15_000 });
  await send.click();
}

test.describe("assistant to workspace", () => {
  test("nothing is written before the review, and only the chosen items are", async ({ page }) => {
    await ask(page);

    const save = page.getByRole("button", { name: "Guardar no Workspace" }).last();
    await expect(save).toBeVisible({ timeout: 40_000 });
    const before = await page.evaluate(() => localStorage.getItem("ddx-workspace-v1"));
    expect(before).toBeNull();

    await save.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Rever o projeto" })).toBeVisible();

    const items = dialog.locator("section li button");
    const total = await items.count();
    expect(total).toBeGreaterThan(3);
    await expect(dialog.getByText(`${total} de ${total} selecionados`)).toBeVisible();

    await items.first().click();
    await expect(dialog.getByText(`${total - 1} de ${total} selecionados`)).toBeVisible();

    await dialog.getByRole("button", { name: "Criar projeto" }).click();
    await expect(dialog).toBeHidden();

    const stored = await page.evaluate(() => localStorage.getItem("ddx-workspace-v1"));
    expect(stored).toBeTruthy();
    const state = JSON.parse(stored ?? "{}") as {
      projects: { name: string; items: { kind: string; title: string }[] }[];
    };
    expect(state.projects).toHaveLength(1);
    expect(state.projects[0]?.items).toHaveLength(total - 1);
    expect(state.projects[0]?.items.some((item) => item.kind === "task")).toBe(true);
    expect(state.projects[0]?.items.some((item) => item.kind === "reference")).toBe(true);

    const open = page.getByRole("link", { name: "Abrir no Workspace" }).first();
    await open.click();
    await expect(page).toHaveURL(/\/workspace\?project=/);
    await expect(page.getByText(state.projects[0]?.name ?? "").first()).toBeVisible();
    await expect(page.getByText(/01 · /).first()).toBeVisible();
  });

  test("a second save of the same answer reports duplicates instead of copying them", async ({ page }) => {
    await ask(page);
    const save = page.getByRole("button", { name: "Guardar no Workspace" }).last();
    await expect(save).toBeVisible({ timeout: 40_000 });
    await save.click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Criar projeto" }).click();
    await expect(dialog).toBeHidden();

    // Ask again: the same resources must be recognised by slug.
    await page.getByRole("textbox", { name: "Mensagem para o assistente" }).fill("quero criar um website para a minha banda");
    await page.getByRole("button", { name: "Enviar" }).click();
    const saveAgain = page.getByRole("button", { name: "Guardar no Workspace" }).last();
    await expect(saveAgain).toBeVisible({ timeout: 40_000 });
    await saveAgain.click();
    const second = page.getByRole("dialog");
    await expect(second).toBeVisible();
    await expect(second.getByText(/deixados de fora porque o workspace já os tem/)).toBeVisible();
    await expect(second.getByRole("button", { name: "Criar projeto" })).toBeDisabled();
  });
});
