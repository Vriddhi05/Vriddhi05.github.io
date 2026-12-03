import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const captures = resolve("docs/screenshots");
const viewports = [
  { width: 320, height: 780 },
  { width: 360, height: 800 },
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 }
];

test.beforeAll(() => mkdir(captures, { recursive: true }));

for (const viewport of viewports) {
  test(`responsive composition at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    page.on("requestfailed", request => errors.push(`${request.url()} ${request.failure()?.errorText || "failed"}`));
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Vriddhi Kakkar.", level: 1 })).toBeVisible();
    await expect.poll(() => page.locator(".hero-portrait img").evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    if (viewport.width > 760) {
      await expect(page.locator(".hero-portrait")).toHaveClass(/cutout-ready/);
      await expect(page.locator(".hero-portrait canvas")).toBeVisible();
      const mask = await page.locator(".portrait-cutout").evaluate(canvas => {
        const context = canvas.getContext("2d");
        return {
          backdropAlpha: context.getImageData(2, 2, 1, 1).data[3],
          faceAlpha: context.getImageData(Math.floor(canvas.width * .56), Math.floor(canvas.height * .4), 1, 1).data[3]
        };
      });
      expect(mask.backdropAlpha).toBeLessThan(8);
      expect(mask.faceAlpha).toBeGreaterThan(245);
    } else {
      await expect(page.locator(".hero-portrait img")).toBeVisible();
      await expect(page.locator(".portrait-cutout")).toHaveCount(0);
    }
    await page.locator("#work").scrollIntoViewIfNeeded();
    await expect(page.locator(".feature-row")).toHaveCount(6);
    await expect(page.locator(".archive-item")).toHaveCount(10);
    const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth }));
    expect(dimensions.document, `document width ${dimensions.document}px exceeds viewport ${dimensions.viewport}px`).toBeLessThanOrEqual(viewport.width + 1);
    expect(errors, errors.join("\n")).toEqual([]);
    await page.screenshot({ path: resolve(captures, `${viewport.width}x${viewport.height}.jpg`), type: "jpeg", quality: 82, animations: "disabled" });
  });
}

test("navigation, recruiter résumé, project search, and case study links work", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.locator("#menuToggle");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("link", { name: "Selected work", exact: true }).click();
  await expect(page).toHaveURL(/#work$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await page.getByRole("link", { name: "View résumé" }).click();
  await expect(page).toHaveURL(/resume\.html$/);
  await expect(page.getByRole("heading", { name: "Vriddhi Kakkar" })).toBeVisible();
  await expect(page.getByText(/Expected 2027/)).toBeVisible();
  await page.goto("/");
  await page.locator("#projectSearch").fill("GPU");
  await expect(page.locator("#projectArchive .archive-item:visible")).toHaveCount(2);
  await page.locator("#projectSearch").fill("");
  await page.getByRole("button", { name: "Read the SiliconIQ case study" }).click();
  await expect(page.locator("#caseStudyDialog")).toBeVisible();
  await expect(page.locator("#caseStudyDialog")).toContainText("Synthetic engineering prototype");
  await page.keyboard.press("Escape");
  await expect(page.locator("#caseStudyDialog")).not.toBeVisible();
});

test("GPU and SiliconIQ scenario controls update labeled synthetic outputs", async ({ page }) => {
  await page.goto("/");
  await page.locator("#systems").scrollIntoViewIfNeeded();
  await expect(page.locator("#gpuLoad")).toBeVisible();
  await page.locator("#gpuLoad").evaluate(input => { input.value = "88"; input.dispatchEvent(new Event("input", { bubbles: true })); });
  await expect(page.locator("#gpuLoadValue")).toHaveText("88%");
  await expect(page.locator("#gpuTempValue")).toHaveText("84 °C");
  await expect(page.locator("#gpuFanValue")).toHaveText("81%");
  await expect(page.locator("#lifeInputOutput")).toHaveText("88%");
  await expect(page.locator("#lifeEstimate")).toHaveText("23 months");
  await expect(page.locator(".scenario-controls .demo-caveat")).toContainText("NOT A VALIDATED RUL MODEL");
});

test("evidence workflow and literature architecture explorer are interactive", async ({ page }) => {
  await page.goto("/");
  await page.locator("#systems").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Run walkthrough" }).click();
  await expect(page.locator("#workflowStatus")).toHaveText("COMPLETE · HUMAN REVIEW IS REQUIRED", { timeout: 5000 });
  await expect(page.locator("#workflowSteps li.is-complete")).toHaveCount(4);
  await page.getByRole("button", { name: "Representation" }).click();
  await expect(page.locator("#literatureDetail")).toContainText("Sentence embeddings");
  await page.locator("#systems").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Research tooling" }).click();
  await expect(page.locator("#capabilityDetail")).toContainText("source text");
  await expect(page.locator("#capabilityProject")).toHaveAttribute("href", "#project-literature");
});

test("keyboard navigation, dialog focus, and reduced motion remain accessible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await expect(page.locator(".feature-row")).toHaveCount(6);
  const motion = await page.evaluate(() => ({
    behavior: getComputedStyle(document.documentElement).scrollBehavior,
    transition: getComputedStyle(document.querySelector(".feature-row")).transitionDuration
  }));
  expect(motion.behavior).toBe("auto");
  expect(Number.parseFloat(motion.transition)).toBeLessThan(.001);
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("href", "#main");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Read the PatchPilot case study" }).click();
  await expect(page.locator("#caseStudyDialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close case study" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#caseStudyDialog")).not.toBeVisible();
});

 test("privacy, education, project evidence and contact links are present", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/uses no analytics, advertising, cookies/)).toBeVisible();
  await expect(page.getByText(/Chandigarh University · expected 2027/)).toBeVisible();
  await expect(page.getByRole("link", { name: "LinkedIn", exact: true })).toHaveAttribute("href", "https://www.linkedin.com/in/vriddhi-kakkar-5bb60729b/");
  await page.locator("#work").scrollIntoViewIfNeeded();
  await expect(page.locator(".archive-repo")).toHaveCount(10);
  const missingAlt = await page.locator("img:not([alt])").count();
  expect(missingAlt).toBe(0);
  const evidenceImages = page.locator(".feature-media img");
  await expect(evidenceImages).toHaveCount(2);
  for (const image of await evidenceImages.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
  }
});
