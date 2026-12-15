import { expect, test, type Download } from "@playwright/test";
import { parseWebmMetadata } from "../lib/webm";

async function readDownload(download: Download) {
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

async function seedCollection(page: import("@playwright/test").Page, name: string) {
  await page.addInitScript((collectionName) => {
    try {
      if (!localStorage.getItem("ddx-onboarding-skip")) {
        localStorage.setItem("ddx-onboarding-skip", "yes");
      }
      // addInitScript runs on every navigation: seed once, never overwrite the
      // board the test has just written to.
      if (localStorage.getItem("ddx-saved-v1")) return;
      const at = new Date().toISOString();
      localStorage.setItem(
        "ddx-saved-v1",
        JSON.stringify({
          version: 1,
          items: [],
          collections: [
            { id: "c-e2e", name: collectionName, items: [], createdAt: at, updatedAt: at },
          ],
        }),
      );
    } catch {
      /* storage may be blocked */
    }
  }, name);
}

test.describe("signature lab integration", () => {
  test("discover, customise, save to a board and export the exact parameters", async ({ page }) => {
    await seedCollection(page, "Jornada completa");
    await page.goto("/effects/lab/fluid-orb");
    await expect(page.locator(".sig__stage canvas")).toBeVisible();

    await page.locator('button[title="Brasa"]').click();
    await expect(page.locator('button[title="Brasa"]')).toHaveAttribute("aria-pressed", "true");
    await page.getByPlaceholder("Nome do preset").fill("Review board");
    await page.getByRole("button", { name: /Guardar preset no board/ }).click();
    await expect(page.getByText("Preset guardado e adicionado ao board.")).toBeVisible();

    const stored = await page.evaluate(() => ({
      presets: localStorage.getItem("ddx-signature-presets-v1"),
      saved: localStorage.getItem("ddx-saved-v1"),
    }));
    expect(stored.presets).toContain("Review board");
    expect(JSON.parse(stored.presets ?? "{}").presets[0].values.palette).toBe("ember");
    expect(stored.saved).toContain("library:component-fluid-orb");

    await page.goto("/favorites");
    await page.getByRole("button", { name: /Jornada completa/ }).click();
    // The board resolves library metadata over HTTP after mount; the export is
    // only meaningful once the row exists.
    await expect(page.getByRole("link", { name: /Fluid Orb/ }).first()).toBeVisible();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /Exportar \.md/ }).click();
    const file = (await readDownload(await downloadPromise)).toString("utf8");
    expect(file).toContain("Review board");
    expect(file).toContain('"palette": "ember"');
    expect(file).toContain("Parâmetros guardados");
    expect(file).toContain("Fluid Orb");
  });

  test("changes the render profile by pointer and keyboard, and reports it to the document", async ({ page }) => {
    await page.goto("/effects/lab/fluid-orb");
    // WebKit can paint the quality control before React attaches; a click at
    // that moment is lost and the assertion would blame the feature.
    await page.waitForFunction(() => document.documentElement.dataset.hydrated === "true");
    const low = page.getByRole("button", { name: "Baixa", exact: true });
    await low.click();
    await expect(low).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-render-profile", "low");
    await expect(page.locator(".sig__quality-current")).toHaveText("Baixa");
    await expect(page.locator(".sig__stage canvas")).toHaveAttribute("data-render-profile", "low");

    const high = page.getByRole("button", { name: "Alta", exact: true });
    await high.focus();
    await page.keyboard.press("Enter");
    await expect(high).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-render-profile", "high");

    await page.getByRole("button", { name: /Automática/ }).click();
    await expect(page.getByRole("button", { name: /Automática/ })).toHaveAttribute("aria-pressed", "true");
  });

  test("exports a validated PNG at the chosen resolution", async ({ page }) => {
    await page.goto("/effects/lab/fluid-orb");
    await expect(page.locator(".sig__stage canvas")).toBeVisible();
    // The export controls are server-rendered; select after hydration, or the
    // native change is overwritten by React's first commit.
    await expect(page.locator(".sig__quality-current")).not.toHaveText("—");
    await page.locator(".sig__export-grid select").first().selectOption("720p");
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /^PNG$/ }).click();
    const file = await readDownload(await downloadPromise);
    expect(file.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(file.readUInt32BE(16)).toBe(1280);
    expect(file.readUInt32BE(20)).toBe(720);
    await expect(page.locator(".sig__export-status")).toContainText("1280×720");
  });

});

// The suite runs with reduced motion, which correctly freezes the demo. A video
// export must be tested with motion enabled, or every frame is the background.
test.describe("signature lab animated export", () => {
  test.use({ reducedMotion: "no-preference" });

  test("records a real WebM at the chosen resolution", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "MediaRecorder export is asserted in Chromium.");
    test.setTimeout(45_000);
    await page.goto("/effects/lab/fluid-orb");
    await expect(page.locator(".sig__stage canvas")).toBeVisible();
    await expect(page.locator(".sig__quality-current")).not.toHaveText("—");
    await page.locator(".sig__export-grid select").first().selectOption("720p");
    await page.locator(".sig__export-grid select").nth(1).selectOption("3s");
    // Let the scene render its first animated frames before captureStream starts.
    await page.waitForTimeout(2000);
    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /^WebM$/ }).click();
    const file = await readDownload(await downloadPromise);
    const metadata = parseWebmMetadata(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
    expect(metadata).not.toBeNull();
    expect(metadata!.width).toBe(1280);
    expect(metadata!.height).toBe(720);
    expect(metadata!.durationKnown).toBe(true);
    expect(metadata!.duration).toBeGreaterThan(2.2);

    // A technically valid container is not proof of content: decode a frame and
    // require pixels that differ from the empty background.
    // Decode on a blank page: the app's CSP blocks blob media on its own origin.
    const decoder = await context.newPage();
    const decoded = await decoder.evaluate(async (base64) => {
      const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: "video/webm" }));
      try {
        const video = document.createElement("video");
        video.muted = true;
        video.src = url;
        await new Promise<void>((resolve, reject) => {
          video.onloadedmetadata = () => resolve();
          video.onerror = () => reject(new Error("The exported WebM did not decode."));
        });
        video.currentTime = Math.min(1, (video.duration || 2) / 2);
        await new Promise<void>((resolve) => {
          video.onseeked = () => resolve();
        });
        const probe = document.createElement("canvas");
        probe.width = 64;
        probe.height = 36;
        const context = probe.getContext("2d");
        context?.drawImage(video, 0, 0, probe.width, probe.height);
        const data = context?.getImageData(0, 0, probe.width, probe.height).data ?? new Uint8ClampedArray();
        let different = 0;
        for (let index = 0; index < data.length; index += 4) {
          if (
            Math.abs((data[index] ?? 0) - 5) > 6 ||
            Math.abs((data[index + 1] ?? 0) - 7) > 6 ||
            Math.abs((data[index + 2] ?? 0) - 10) > 6
          ) {
            different += 1;
          }
        }
        return { different, duration: video.duration };
      } finally {
        URL.revokeObjectURL(url);
      }
    }, file.toString("base64"));
    await decoder.close();
    expect(decoded.duration).toBeGreaterThan(2.2);
    expect(decoded.different).toBeGreaterThan(20);
    await expect(page.locator(".sig__export-status")).toContainText("1280×720");
  });
});

test.describe("signature lab on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("keeps the beginner explanation and export controls without horizontal overflow", async ({ page }) => {
    await page.goto("/effects/lab/fluid-orb");
    await expect(page.locator(".sig__plain")).toBeVisible();
    await expect(page.getByText("Em linguagem simples")).toBeVisible();
    await expect(page.getByText("Bom para")).toBeVisible();
    await expect(page.getByRole("button", { name: /Guardar preset/ })).toBeVisible();
    const overflow = await page.evaluate(() => {
      const root = document.scrollingElement ?? document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);

    await page.goto("/effects/lab");
    await expect(page.locator(".sig-card")).toHaveCount(20);
    await expect(page.locator(".sig-browser__recommended")).toBeVisible();
  });
});

test.describe("signature lab without motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("keeps a static composition and refuses a fake PNG for a CSS-only demo", async ({ page }) => {
    await page.goto("/effects/lab/kinetic-type");
    await expect(page.locator(".sig__plain")).toBeVisible();
    await expect(page.locator(".sig__stage canvas")).toHaveCount(0);
    await page.getByRole("button", { name: /^PNG$/ }).click();
    await expect(page.locator(".sig__export-status")).toContainText("não tem canvas");
    // The text export works without a canvas: the download proves it.
    const downloadPromise = page.waitForEvent("download");
    await page.locator(".sig__export-actions button", { hasText: "JSON" }).click();
    const download = await downloadPromise;
    expect((await readDownload(download)).toString("utf8")).toContain("devdocx-signature-config");
  });
});
