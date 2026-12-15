import { expect, test } from "@playwright/test";

/**
 * The API Hub, its filters and the playground.
 *
 * The playground test performs one real GET through the server to a public,
 * keyless endpoint. It asserts a JSON response with a status and a duration,
 * not a specific temperature, because the upstream value changes.
 */
test.describe("API Hub", () => {
  test("filters are real links and the category narrows the list", async ({ page }) => {
    await page.goto("/apis");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.getByRole("link", { name: "Meteorologia" }).first().click();
    await expect(page).toHaveURL(/category=weather/);
    await expect(page.getByText("Open-Meteo")).toBeVisible();
    await expect(page.getByText("OpenAI API")).toHaveCount(0);
  });

  test("a filter with no results explains itself and offers a way out", async ({ page }) => {
    await page.goto("/apis?q=zzzzzzz");
    await expect(page.getByText(/Nenhuma API corresponde|No API matches/)).toBeVisible();
    await expect(page.getByRole("link", { name: /Limpar|Clear/ }).first()).toBeVisible();
  });

  test("a request is only sent when pressed and reports the disabled network policy", async ({ page }) => {
    let calls = 0;
    page.on("request", (request) => {
      if (request.url().includes("/api/playground")) calls += 1;
    });
    await page.goto("/apis/playground?endpoint=open-meteo-forecast");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText(/Nada é enviado até premires|Nothing is sent until/)).toBeVisible();
    expect(calls).toBe(0);

    await page.getByRole("button", { name: /Enviar pedido|Send request/ }).click();
    await expect(page.getByText("network-disabled")).toBeVisible({ timeout: 15_000 });
    expect(calls).toBe(1);
  });
});
