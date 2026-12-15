/**
 * Measures horizontal overflow at several widths and names the elements that
 * cross the viewport. It exists to find the cause of a reported 31–89 px
 * overflow, so no blanket `overflow-x: hidden` is used as a fix.
 */
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://127.0.0.1:3000";
const paths = process.argv.slice(2).map((path) => (path.startsWith("/") ? path : `/${path}`));
if (paths.length === 0) {
  paths.push("/design/components", "/design/components/liquid-button", "/design/components/aurora-text");
}
const widths = (process.env.WIDTHS ?? "320,360,390,430,768")
  .split(",")
  .map((value) => Number(value.trim()))
  .filter((value) => Number.isFinite(value));

const browser = await chromium.launch();
let failures = 0;

for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  for (const path of paths) {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    const result = await page.evaluate(() => {
      const doc = document.documentElement;
      const overflow = doc.scrollWidth - window.innerWidth;
      const offenders = [];
      if (overflow > 1) {
        for (const element of document.querySelectorAll("body *")) {
          const style = getComputedStyle(element);
          if (style.position === "fixed" || style.display === "none" || style.visibility === "hidden") continue;
          if (element.closest(".atmosphere")) continue;
          const rect = element.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (rect.right > window.innerWidth + 1 || rect.left < -1) {
            const id = element.id ? `#${element.id}` : "";
            const cls = typeof element.className === "string" && element.className
              ? `.${element.className.trim().split(/\s+/).slice(0, 3).join(".")}`
              : "";
            offenders.push({
              tag: element.tagName.toLowerCase(),
              selector: `${element.tagName.toLowerCase()}${id}${cls}`,
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
              text: (element.textContent ?? "").trim().slice(0, 48),
            });
          }
        }
      }
      return { overflow, scrollWidth: doc.scrollWidth, offenders: offenders.slice(0, 14) };
    });
    const flag = result.overflow > 1;
    if (flag) failures += 1;
    console.log(`${width}px ${path}: overflow=${result.overflow}px scrollWidth=${result.scrollWidth}`);
    if (flag) {
      for (const offender of result.offenders) {
        console.log(`   ${offender.selector} [${offender.left}..${offender.right}] w=${offender.width} "${offender.text}"`);
      }
    }
  }
  await page.close();
}

await browser.close();
process.exit(failures > 0 ? 1 : 0);
