import { test, expect } from "@playwright/test";

/**
 * A visitor can type in the assistant before React hydrates. The textarea is
 * uncontrolled and the hook adopts the DOM value on mount, so the text and the
 * send button survive hydration. The JavaScript bundles are delayed to create
 * that window on purpose; without the fix the text disappears.
 */
test.describe("typing before hydration", () => {
  test("the assistant keeps text typed before React hydrates", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      } catch {
        /* storage may be blocked */
      }
    });
    await page.route("**/_next/static/**/*.js", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 2500));
      await route.continue();
    });

    await page.goto("/assistant", { waitUntil: "commit" });
    const field = page.getByRole("textbox", { name: "Mensagem para o assistente" });
    await field.waitFor({ state: "visible" });
    await field.click();
    await page.keyboard.type("texto escrito antes da hidratação", { delay: 10 });
    await expect(field).toHaveValue("texto escrito antes da hidratação");
    // Autofill and password managers write the value programmatically, before
    // any listener exists. This path lost the text in WebKit.
    await field.fill("preenchido antes da hidratação");
    await expect(field).toHaveValue("preenchido antes da hidratação");

    // Wait for hydration to finish: the send button reads the adopted text.
    const send = page.getByRole("button", { name: "Enviar" });
    await expect(send).toBeEnabled({ timeout: 30_000 });
    await page.waitForTimeout(1000);
    await expect(field).toHaveValue("preenchido antes da hidratação");
  });
});
