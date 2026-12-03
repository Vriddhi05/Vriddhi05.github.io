import { test, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const captures = resolve("docs/screenshots");
const viewports = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 800 }
];

test.beforeAll(async () => mkdir(captures, { recursive: true }));

for (const viewport of viewports) {
  test(`renders without viewport overflow at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("requestfailed", (request) => errors.push(`${request.url()} ${request.failure()?.errorText || "failed"}`));
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.locator("#featuredProjects .project-trigger")).toHaveCount(6);
    await expect(page.locator("#projectArchive .archive-card")).toHaveCount(10);
    await expect(page.locator("#heroPortrait img")).toBeVisible();
    await expect(page.locator("#heroPortrait")).toHaveClass(/is-revealed/, { timeout: 5000 });
    await page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = "auto";
      for (let y = 0; y < document.body.scrollHeight; y += Math.max(400, innerHeight * 0.8)) {
        window.scrollTo(0, y);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });
    await page.waitForTimeout(200);
    const dimensions = await page.evaluate(() => ({ document: document.documentElement.scrollWidth, viewport: innerWidth }));
    expect(dimensions.document, `document width ${dimensions.document}px exceeds viewport ${dimensions.viewport}px`).toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(errors, errors.join("\n")).toEqual([]);
    const label = `${viewport.width}x${viewport.height}.png`;
    await page.screenshot({ path: resolve(captures, label), fullPage: true, animations: "disabled" });
  });
}

test("project atlas, archive, case studies, and GPU demonstration work", async ({ page }) => {
  await page.goto("/");
  const rail = page.locator("#projectViewport");
  await rail.focus();
  await page.keyboard.press("End");
  await expect(page.locator("#atlasPosition")).toHaveText("06 / 06");
  await page.keyboard.press("Home");
  await expect(page.locator("#atlasPosition")).toHaveText("01 / 06");

  await page.locator("#projectSearch").fill("GPU");
  await expect(page.locator("#projectArchive .archive-card:visible")).toHaveCount(2);
  await expect(page.locator("#archiveCount")).toContainText("02 PROJECTS");
  await page.locator("#projectSearch").fill("");
  await page.getByRole("button", { name: "Open the SiliconIQ case study" }).first().click();
  await expect(page.locator("#caseStudyDialog")).toBeVisible();
  await expect(page.locator("#caseStudyDialog")).toContainText("Synthetic engineering prototype");
  await page.keyboard.press("Escape");
  await expect(page.locator("#caseStudyDialog")).not.toBeVisible();

  await page.locator("#gpuLoad").evaluate((input) => { input.value = "88"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await expect(page.locator("#gpuLoadValue")).toHaveText("88%");
  await expect(page.locator("#gpuTempValue")).toHaveText("84 C");
  await page.getByRole("button", { name: "Applied AI & ML" }).click();
  await expect(page.locator("#capabilityDetail")).toContainText("visible inputs");
});

test("drag momentum, lab controls, and keyboard-accessible movement work", async ({ page }) => {
  await page.goto("/");
  const rail = page.locator("#projectViewport");
  await rail.scrollIntoViewIfNeeded();
  const railBox = await rail.boundingBox();
  const before = await rail.evaluate((node) => node.scrollLeft);
  const startX = railBox.x + railBox.width * 0.78;
  const startY = railBox.y + railBox.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX - 260, startY, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(180);
  expect(await rail.evaluate((node) => node.scrollLeft)).toBeGreaterThan(before + 150);

  const grip = page.getByRole("button", { name: "Move telemetry window" });
  await grip.scrollIntoViewIfNeeded();
  const gripBox = await grip.boundingBox();
  await page.mouse.move(gripBox.x + gripBox.width / 2, gripBox.y + gripBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(gripBox.x + gripBox.width / 2 + 120, gripBox.y + gripBox.height / 2 + 42, { steps: 8 });
  await page.mouse.up();
  await expect(grip).toHaveAttribute("aria-valuetext", /moved/);
  const moved = await grip.getAttribute("aria-valuetext");
  await grip.focus();
  await page.keyboard.press("ArrowRight");
  expect(await grip.getAttribute("aria-valuetext")).not.toBe(moved);
});

test("cursor-responsive portrait and magnetic links respond to the pointer", async ({ page }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "GitHub ↗" }).first();
  const box = await link.boundingBox();
  await page.mouse.move(box.x + box.width / 2 + 15, box.y + box.height / 2 + 10);
  await page.waitForTimeout(100);
  await expect(link).toHaveCSS("transform", /matrix/);
  const heroBox = await page.locator(".hero").boundingBox();
  await page.mouse.move(heroBox.x + heroBox.width * 0.58, heroBox.y + heroBox.height * 0.52);
  await expect.poll(() => page.locator("#liquidDisplacement").getAttribute("scale")).not.toBe("0");
});

test("sample workflow advances through its evidence stages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Run sample workflow" }).click();
  await expect(page.locator("#workflowStatus")).toHaveText("COMPLETE / HUMAN REVIEW READY", { timeout: 5000 });
  await expect(page.locator("#workflowSteps li.is-complete")).toHaveCount(4);
});

test("reduced motion removes motion effects and reveals content immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#skipReveal")).toBeHidden();
  await expect(page.locator("#heroPortrait")).toHaveClass(/is-revealed/);
  const motion = await page.evaluate(() => ({ behavior: getComputedStyle(document.documentElement).scrollBehavior, transition: getComputedStyle(document.querySelector(".project")).transitionDuration }));
  expect(motion.behavior).toBe("auto");
  expect(Number.parseFloat(motion.transition)).toBeLessThan(0.001);
});

test("touch input moves a draggable lab window on a phone viewport", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("link", { name: "Work", exact: true }).tap();
  await expect(page).toHaveURL(/#work$/);
  const grip = page.getByRole("button", { name: "Move audit window" });
  await grip.scrollIntoViewIfNeeded();
  const before = await grip.getAttribute("aria-valuetext");
  const box = await grip.boundingBox();
  const session = await context.newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: box.x + 30, y: box.y + 20, radiusX: 4, radiusY: 4, force: 1 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: box.x + 90, y: box.y + 65, radiusX: 4, radiusY: 4, force: 1 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect(grip).toHaveAttribute("aria-valuetext", /moved/);
  expect(await grip.getAttribute("aria-valuetext")).not.toBe(before);
  await context.close();
});

test("records the interactive engineering demo", async ({ browser }) => {
  const videoDir = resolve("test-results", "demo-recording");
  await mkdir(videoDir, { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: videoDir, size: { width: 1440, height: 900 } } });
  const page = await context.newPage();
  await page.goto("/");
  await page.locator("#archive").scrollIntoViewIfNeeded();
  await page.locator("#projectArchive").getByRole("button", { name: "Open the GPU Health Review Dashboard case study" }).click();
  await page.waitForTimeout(800);
  await page.keyboard.press("Escape");
  await page.locator("#engine-room").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Run sample workflow" }).click();
  await expect(page.locator("#workflowStatus")).toHaveText("COMPLETE / HUMAN REVIEW READY", { timeout: 5000 });
  const video = page.video();
  await context.close();
  const output = resolve("docs/media/engineering-demo.webm");
  await mkdir(resolve("docs/media"), { recursive: true });
  await video.saveAs(output);
});

test("records local Chromium navigation timings and transferred bytes", async ({ page, browser }) => {
  await page.addInitScript(() => {
    window.__largestContentfulPaint = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__largestContentfulPaint = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(350);
  const measurement = await page.evaluate(() => {
    const navigation = performance.getEntriesByType("navigation")[0];
    const resources = performance.getEntriesByType("resource");
    const paint = performance.getEntriesByType("paint");
    return {
      collectedAt: new Date().toISOString(),
      viewport: { width: innerWidth, height: innerHeight },
      timingsMs: {
        timeToFirstByte: Math.round(navigation.responseStart),
        domContentLoaded: Math.round(navigation.domContentLoadedEventEnd),
        loadEventEnd: Math.round(navigation.loadEventEnd),
        firstContentfulPaint: Math.round(paint.find((entry) => entry.name === "first-contentful-paint")?.startTime || 0),
        largestContentfulPaint: Math.round(window.__largestContentfulPaint)
      },
      transferredBytes: resources.reduce((sum, entry) => sum + entry.transferSize, navigation.transferSize),
      resourceCount: resources.length
    };
  });
  await mkdir("docs/performance", { recursive: true });
  await writeFile("docs/performance/local-chromium.json", `${JSON.stringify({ browser: `Chromium ${browser.version()}`, note: "Local static preview; timing values depend on host hardware and are not a production SLO.", ...measurement }, null, 2)}\n`);
  expect(measurement.timingsMs.firstContentfulPaint).toBeGreaterThan(0);
  expect(measurement.transferredBytes).toBeGreaterThan(0);
});
