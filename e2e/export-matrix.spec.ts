import { expect, test, type Download, type Page } from "@playwright/test";
import { parseWebmMetadata } from "../lib/webm";

async function readDownload(download: Download) {
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

async function ready(page: Page) {
  await page.goto("/effects/lab/depth-field");
  // The export controls are server-rendered; wait for hydration so the native
  // select is not repainted back to "stage".
  await expect(page.locator(".sig__quality-current")).not.toHaveText("—");
}

async function decodeFrames(page: Page, base64: string, seconds: number[]) {
  return page.evaluate(
    async ({ base64, seconds }) => {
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
        const probe = document.createElement("canvas");
        probe.width = 64;
        probe.height = 36;
        const context = probe.getContext("2d");
        const signatures: number[] = [];
        for (const second of seconds) {
          video.currentTime = Math.min(second, Math.max(0, (video.duration || 3) - 0.1));
          await new Promise<void>((resolve) => {
            video.onseeked = () => resolve();
          });
          context?.drawImage(video, 0, 0, probe.width, probe.height);
          const data = context?.getImageData(0, 0, probe.width, probe.height).data ?? new Uint8ClampedArray();
          let sum = 0;
          let different = 0;
          for (let index = 0; index < data.length; index += 4) {
            sum += (data[index] ?? 0) + (data[index + 1] ?? 0) + (data[index + 2] ?? 0);
            if (
              Math.abs((data[index] ?? 0) - 5) > 6 ||
              Math.abs((data[index + 1] ?? 0) - 7) > 6 ||
              Math.abs((data[index + 2] ?? 0) - 10) > 6
            ) {
              different += 1;
            }
          }
          signatures.push(sum + different * 1_000_000);
        }
        return { duration: video.duration, signatures };
      } finally {
        URL.revokeObjectURL(url);
      }
    },
    { base64, seconds },
  );
}

test.describe("export matrix", () => {
  test("exports a portrait PNG from the 3D particle field", async ({ page }) => {
    await ready(page);
    await page.locator(".sig__export-grid select").first().selectOption("portrait");
    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /^PNG$/ }).click();
    const file = await readDownload(await downloadPromise);
    expect(file.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    expect(file.readUInt32BE(16)).toBe(1080);
    expect(file.readUInt32BE(20)).toBe(1350);
  });

  test("exports a square PNG from the procedural halftone", async ({ page }) => {
    await page.goto("/effects/lab/halftone-bloom");
    await expect(page.locator(".sig__quality-current")).not.toHaveText("—");
    await page.locator(".sig__export-grid select").first().selectOption("square");
    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /^PNG$/ }).click();
    const file = await readDownload(await downloadPromise);
    expect(file.readUInt32BE(16)).toBe(1080);
    expect(file.readUInt32BE(20)).toBe(1080);
  });

  test("records a Canvas 2D demo while the quality profile changes", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "MediaRecorder export is asserted in Chromium.");
    test.setTimeout(60_000);
    await ready(page);
    await page.locator(".sig__export-grid select").first().selectOption("720p");
    await page.locator(".sig__export-grid select").nth(1).selectOption("3s");
    const downloadPromise = page.waitForEvent("download", { timeout: 45_000 });
    await page.getByRole("button", { name: /^WebM$/ }).click();
    // Change the profile mid-recording: the recorder must keep driving the same
    // canvas, not restart or hand over to an empty composition.
    await page.waitForTimeout(900);
    await page.getByRole("button", { name: "Baixa", exact: true }).click();
    const file = await readDownload(await downloadPromise);
    const metadata = parseWebmMetadata(
      file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer,
    );
    expect(metadata).not.toBeNull();
    expect(metadata!.width).toBe(1280);
    expect(metadata!.height).toBe(720);
    expect(metadata!.duration).toBeGreaterThan(2.2);

    const decoder = await context.newPage();
    const decoded = await decodeFrames(decoder, file.toString("base64"), [0.4, 1.4, 2.6]);
    await decoder.close();
    expect(decoded.duration).toBeGreaterThan(2.2);
    expect(new Set(decoded.signatures).size).toBe(3);
  });

  test("stops a continuous recording and still validates the file", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "MediaRecorder export is asserted in Chromium.");
    test.setTimeout(60_000);
    await ready(page);
    await page.locator(".sig__export-grid select").first().selectOption("720p");
    await page.locator(".sig__export-grid select").nth(1).selectOption("loop");
    const downloadPromise = page.waitForEvent("download", { timeout: 45_000 });
    await page.getByRole("button", { name: /^WebM$/ }).click();
    await page.waitForTimeout(1_800);
    await page.getByRole("button", { name: /Parar e validar/ }).click();
    const file = await readDownload(await downloadPromise);
    const metadata = parseWebmMetadata(
      file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer,
    );
    expect(metadata).not.toBeNull();
    expect(metadata!.duration).toBeGreaterThan(1.2);
    expect(metadata!.width).toBe(1280);
    expect(metadata!.height).toBe(720);
  });
});
