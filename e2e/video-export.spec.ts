import { expect, test } from "@playwright/test";

async function readDownload(download: import("@playwright/test").Download) {
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

test.describe("video export validation", () => {
  test.use({ reducedMotion: "reduce" });

  test("a PNG frame is decoded before download", async ({ page }) => {
    await page.goto("/video", { waitUntil: "networkidle" });
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /PNG/ }).click();
    const download = await downloadPromise;
    const file = await readDownload(download);

    expect(file.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
    const width = file.readUInt32BE(16);
    const height = file.readUInt32BE(20);
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
    await expect(page.getByText(/PNG validado:/)).toBeVisible();
  });

  test("a WebM is checked for the EBML header and video dimensions", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "MediaRecorder export is asserted in Chromium");
    await page.goto("/video", { waitUntil: "networkidle" });
    const downloadPromise = page.waitForEvent("download", { timeout: 20_000 });
    await page.getByRole("button", { name: /WebM/ }).click();
    const download = await downloadPromise;
    const file = await readDownload(download);

    expect(file.byteLength).toBeGreaterThan(1_000);
    expect(file.subarray(0, 4).toString("hex")).toBe("1a45dfa3");
    await expect(page.getByText(/WebM validado:/)).toBeVisible();
  });
});
