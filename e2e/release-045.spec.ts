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

test.describe("build my project", () => {
  test("runs idea → requirements → technologies → plan → tasks → Workspace", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/build");
    // The first paint is readable but inert until React attaches; typing or
    // clicking earlier is lost, so wait for the app's own hydration signal.
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");

    await page.locator("#idea").fill("Quero criar um antivírus defensivo para Windows");
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByRole("button", { name: "Criar plano" }).click();

    // Technologies come from the catalogue, not from a model.
    await expect(page.getByText("YARA", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("ClamAV", { exact: true }).first()).toBeVisible();

    await page.getByRole("button", { name: "Rever plano" }).click();
    await expect(page.getByRole("heading", { name: /Antivírus defensivo/ }).first()).toBeVisible();
    await expect(page.getByText(/não é um antivírus pronto para produção/)).toBeVisible();

    await page.getByRole("button", { name: "Escolher tarefas" }).click();
    await page.getByRole("button", { name: "Criar projeto no Workspace" }).click();
    await expect(page.getByText("Projeto criado no Workspace")).toBeVisible();

    const stored = await page.evaluate(() => localStorage.getItem("ddx-workspace-v1"));
    expect(stored).toBeTruthy();
    const workspace = JSON.parse(stored ?? "{}") as {
      projects: { name: string; items: { kind: string; title: string }[] }[];
    };
    expect(workspace.projects.length).toBeGreaterThan(0);
    const project = workspace.projects[workspace.projects.length - 1]!;
    expect(project.items.some((item) => item.kind === "tool" && item.title === "YARA")).toBe(true);
    expect(project.items.some((item) => item.kind === "task")).toBe(true);

    await page.getByRole("link", { name: "Abrir Workspace" }).click();
    await expect(page).toHaveURL(/\/workspace/);
  });

  test("refuses to invent a stack when the idea is too vague", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/build");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await page.locator("#idea").fill("Quero fazer uma coisa qualquer");
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByRole("button", { name: "Criar plano" }).click();
    await expect(page.getByText(/Preciso de mais detalhe antes de propor uma stack/)).toBeVisible();
    await expect(page.getByRole("heading", { name: /Antivírus/ })).toHaveCount(0);
  });
});

test.describe("guided tutorial", () => {
  test("starts from preferences, explains a real element, and Escape pauses it", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: /Repetir tutorial guiado/ }).click();

    const step = page.getByRole("dialog").filter({ hasText: "Escolhe o que queres criar" });
    await expect(step).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText("1/9")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog").filter({ hasText: "Escolhe o que queres criar" })).toHaveCount(0);

    const stored = await page.evaluate(() => localStorage.getItem("ddx-tour-v1"));
    expect(stored).toBeTruthy();
    expect(JSON.parse(stored ?? "{}").status).toBe("paused");
  });

  test("stays usable when a step has no visible element", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
        localStorage.setItem(
          "ddx-tour-v1",
          JSON.stringify({ version: 1, status: "active", step: 4, seen: ["intent", "search", "category", "demo"] }),
        );
      } catch {
        /* storage may be blocked */
      }
    });
    await page.goto("/");

    const card = page.getByRole("dialog").filter({ hasText: "Personaliza um efeito" });
    await expect(card).toBeVisible({ timeout: 10_000 });
    await expect(card.getByRole("button", { name: "Seguir" })).toBeVisible();
  });
});

test.describe("resource passport", () => {
  test("shows the practical answers and a working first step", async ({ page }) => {
    await skipOnboarding(page);
    await page.goto("/resources/yara");
    await expect(page.getByText("Passaporte prático")).toBeVisible();
    await expect(page.getByText("Quando não utilizar")).toBeVisible();
    await expect(page.getByText("Primeiro passo")).toBeVisible();
    await expect(page.getByText(/regra para o ficheiro de teste EICAR/)).toBeVisible();
  });
});
