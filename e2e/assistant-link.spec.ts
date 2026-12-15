import { test, expect, type Page } from "@playwright/test";

/**
 * A link may prepare a question. It must never send it: a Referer proves where
 * the browser came from, not that the visitor wants to spend an AI request.
 */
async function skipOnboarding(page: Page) {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ddx-onboarding-skip", "yes");
    } catch {
      /* storage may be blocked */
    }
  });
}

function watchChatPosts(page: Page) {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/api/chat")) posts.push(request.url());
  });
  return posts;
}

test.describe("assistant deep link", () => {
  for (const [name, referer] of [
    ["an external referrer", "https://example.com/phish"],
    ["a same-site referrer", "same-site"],
  ] as const) {
    test(`${name} waits for a click before any model request`, async ({ page, baseURL }) => {
      await skipOnboarding(page);
      const posts = watchChatPosts(page);
      const header = referer === "same-site" ? `${baseURL}/explore` : referer;
      await page.goto("/assistant?q=Quero%20uma%20stack%20gratuita", { referer: header });

      const notice = page.getByRole("group", { name: /Pergunta vinda de uma ligação|Question from a link/ });
      await expect(notice).toBeVisible();
      await expect(
        page.getByRole("textbox", { name: /Mensagem para o assistente|Message to the assistant/ }),
      ).toHaveValue(/stack gratuita/i);
      await page.waitForTimeout(1500);
      expect(posts).toHaveLength(0);

      await notice.getByRole("button", { name: /Enviar pergunta|Send question/ }).click();
      await expect.poll(() => posts.length, { timeout: 15_000 }).toBeGreaterThan(0);
      await expect(notice).toBeHidden();
    });
  }

  test("a plain visit keeps the composer empty and asks nothing", async ({ page }) => {
    await skipOnboarding(page);
    const posts = watchChatPosts(page);
    await page.goto("/assistant");
    await expect(page.getByRole("group", { name: /Pergunta vinda de uma ligação|Question from a link/ })).toBeHidden();
    await page.waitForTimeout(800);
    expect(posts).toHaveLength(0);
  });
});
