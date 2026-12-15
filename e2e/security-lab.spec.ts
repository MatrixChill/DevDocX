import { expect, test, type Page } from "@playwright/test";
import { SECURITY_LABS } from "../lib/security-lab";
import { SECURITY_LABS_EN } from "../lib/security-lab-en";

/**
 * Every lab is exercised, not sampled: the suite loops over the data module so
 * a new lab without a working interaction fails here instead of shipping.
 */
test.describe("security lab", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      } catch {
        /* storage may be blocked */
      }
    });
  });

  test("all thirteen labs explain, diagram and accept their correct answer", async ({ page }) => {
    await page.goto("/security/lab");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const items = page.locator(".sec-lab-list__btn");
    await expect(items).toHaveCount(SECURITY_LABS.length);

    for (const [index, lab] of SECURITY_LABS.entries()) {
      await items.nth(index).click();
      await expect(page.locator(".sec-lab-panel h2")).toHaveText(lab.title);
      await expect(page.locator(".sec-lab-panel")).toContainText("Conceito");
      await expect(page.locator(".sec-lab-panel")).toContainText("Prevenção");
      await expect(page.locator(".sec-lab-diagram")).toBeVisible();
      await expect(page.locator(".sec-lab-diagram__node").first()).not.toBeEmpty();

      const correct = lab.options.find((option) => option.correct);
      expect(correct, lab.id).toBeDefined();
      await page.locator(".sec-choice", { hasText: correct!.label }).click();
      // The quiz feedback is the last one: the MFA demo renders its hint in a
      // .sec-feedback earlier in the panel.
      await expect(page.locator(".sec-feedback").last()).toContainText("Correto.");
      await expect(page.locator(".sec-lab-panel")).toContainText(correct!.why.slice(0, 30));
    }
  });

  test("the password meter computes locally and never uploads", async ({ page }) => {
    await page.goto("/security/lab");
    const origin = new URL(page.url()).origin;
    const external: string[] = [];
    page.on("request", (request) => {
      if (new URL(request.url()).origin !== origin) external.push(request.url());
    });
    await page.locator(".sec-lab-list__btn").nth(2).click();
    const input = page.locator("#lab-password");
    await expect(input).toBeVisible();
    await input.fill("correct horse battery staple 42!");
    await expect(page.locator(".sec-meter")).toHaveAttribute("aria-valuenow", /[6-9][0-9]|100/);
    await expect(page.getByText(/bits ·/)).toBeVisible();
    await input.fill("1234");
    await expect(page.locator(".sec-note", { hasText: /bits · muito fraca/ })).toBeVisible();
    expect(external).toEqual([]);
  });

  test("the hash widget produces a real SHA-256 digest in the browser", async ({ page }) => {
    await page.goto("/security/lab");
    await page.locator(".sec-lab-list__btn").nth(3).click();
    const input = page.locator("#lab-hash");
    await input.fill("abc");
    await expect(page.locator(".sec-lab-panel p.sec-evidence").last()).toHaveText(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  test("the cipher widget shifts text and changes with the range", async ({ page }) => {
    await page.goto("/security/lab");
    await page.locator(".sec-lab-list__btn").nth(4).click();
    await page.locator("#lab-cipher").fill("abc");
    await expect(page.locator(".sec-lab-panel p.sec-evidence").last()).toHaveText("def");
    await page.locator("#lab-shift").focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator(".sec-lab-panel p.sec-evidence").last()).toHaveText("bcd");
  });

  test("the MFA widget accepts only the documented demo code", async ({ page }) => {
    await page.goto("/security/lab");
    await page.locator(".sec-lab-list__btn").nth(7).click();
    await page.locator("#lab-mfa-password").fill("ficticia");
    await page.locator("#lab-mfa-code").fill("000000");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(page.getByText(/Código ou palavra-passe fictícia em falta/)).toBeVisible();
    await page.locator("#lab-mfa-code").fill("246810");
    await page.getByRole("button", { name: "Verificar" }).click();
    await expect(page.getByText(/Passou a demonstração/)).toBeVisible();
  });

  test("the English edition translates prose and diagrams but keeps the answers", async ({ page, context }) => {
    await context.addCookies([{ name: "ddx-locale", value: "en", domain: "127.0.0.1", path: "/" }]);
    await page.goto("/security/lab");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Practise without touching anyone.");
    await expect(page.getByText("Lab chain")).toBeVisible();
    await page.locator(".sec-lab-list__btn").first().click();
    const first = SECURITY_LABS_EN["email-fraudulento"];
    const correct = first!.options.find((option) => option.correct);
    await page.locator(".sec-choice", { hasText: correct!.label }).click();
    await expect(page.locator(".sec-feedback").last()).toContainText("Correct.");
  });
});

test.describe("security trail progress", () => {
  test("marks a step in the existing progress store and survives a reload", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      } catch {
        /* ignore */
      }
    });
    await page.goto("/security");
    await page.locator("#trail-iniciacao-ciberseguranca summary").click();
    const step = page.locator("#trail-iniciacao-ciberseguranca .sec-step__btn").first();
    await expect(step).toHaveAttribute("aria-pressed", "false");
    await step.click();
    await expect(step).toHaveAttribute("aria-pressed", "true");
    const stored = await page.evaluate(() => localStorage.getItem("ddx-trail-progress"));
    expect(stored).toContain("iniciacao-ciberseguranca");
    await page.reload();
    await page.locator("#trail-iniciacao-ciberseguranca summary").click();
    await expect(
      page.locator("#trail-iniciacao-ciberseguranca .sec-step__btn").first(),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("Continua de onde paraste")).toBeVisible();
  });

  test("the progress store is the same key used by the tutorials", async ({ page }) => {
    await page.goto("/security");
    await page.locator("#trail-iniciacao-ciberseguranca summary").click();
    await page.locator("#trail-iniciacao-ciberseguranca .sec-step__btn").first().click();
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys.filter((key) => key.includes("progress"))).toEqual(["ddx-trail-progress"]);
  });
});

async function hasHeading(page: Page, name: string) {
  await expect(page.getByRole("heading", { name })).toBeVisible();
}

test.describe("security hub orientation", () => {
  test("shows where to start, practice and self-assessment", async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      } catch {
        /* ignore */
      }
    });
    await page.goto("/security");
    await hasHeading(page, "Do primeiro comando ao relatório final.");
    await page.locator("#trail-iniciacao-ciberseguranca summary").click();
    await expect(page.getByText("Por onde começar").first()).toBeVisible();
    await expect(page.getByText("Onde praticar").first()).toBeVisible();
    await expect(page.getByText("Avalia-te").first()).toBeVisible();
    await expect(page.locator("#trail-iniciacao-ciberseguranca .sec-step__btn")).toHaveCount(4);
  });
});
