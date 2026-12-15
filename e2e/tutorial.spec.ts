import { expect, test } from "@playwright/test";

/**
 * N07: an active tour must explain, not take over the navigation. These two
 * checks run the whole nine-step path and then confirm that a visitor who
 * leaves the scripted route stays where they went.
 */
test.describe("guided tutorial", () => {
  test("the nine steps end in a done state on the declared routes", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: /Repetir tutorial guiado/ }).click({ force: true });
    await expect(page.getByRole("dialog")).toContainText("1/9");

    const routes = ["/", "/explore", "/effects", "/lab", "/explore", "/collections", "/assistant", "/build", "/build"];
    for (const route of routes) {
      await page.getByRole("button", { name: /^(Seguir|Concluir)$/ }).click({ force: true });
      await expect(page).toHaveURL(new RegExp(`${route.replace(/\//g, "\\/")}$`));
    }

    const state = await page.evaluate(() => JSON.parse(localStorage.getItem("ddx-tour-v1") ?? "{}"));
    expect(state.status).toBe("done");
    expect(state.seen).toHaveLength(9);
  });

  test("a visitor who leaves the scripted route is not pulled back", async ({ page }) => {
    await page.goto("/settings");
    await page.getByRole("button", { name: /Repetir tutorial guiado/ }).click({ force: true });
    await expect(page.getByRole("dialog")).toBeVisible();

    // A client-side choice and a full document load must both be respected.
    await page.getByRole("link", { name: /Biblioteca/ }).first().click({ force: true });
    await page.waitForTimeout(700);
    await expect(page).toHaveURL(/\/library$/);
    await page.goto("/library");
    await page.waitForTimeout(1200);
    await expect(page).toHaveURL(/\/library$/);
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});
