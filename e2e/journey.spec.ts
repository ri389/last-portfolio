import { expect, test, type Page } from "@playwright/test";

/**
 * Headless browsers render WebGL on the CPU, which the site treats as a weak device and
 * answers with the fast version. These tests ask for the 3D explicitly, like the toggle does.
 */
const askForImmersive = (page: Page) =>
  page.addInitScript(() => {
    if (!localStorage.getItem("journey-mode")) localStorage.setItem("journey-mode", "immersive");
  });

test.describe("3D journey", () => {
  test("falls back to the readable page when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Version immersive" })).toBeVisible();
    await expect(page.locator("html.journey-3d")).toHaveCount(0);
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Tu as touché le fond. Parlons." })).toBeAttached();
  });

  test("keeps the first screen usable while the 3D loads, then travels with the gauge", async ({ page, isMobile }) => {
    test.slow();
    await askForImmersive(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Daril ARALE" })).toBeInViewport();
    await expect(page.locator("html.journey-3d")).toHaveCount(1);
    await expect(page.locator("canvas")).toHaveCount(1, { timeout: 30_000 });

    const gauge = page.getByRole("navigation", { name: "Couches du site" });
    await gauge.getByRole("button", { name: "03 data" }).click();
    await expect(gauge.getByRole("button", { name: "03 data" })).toHaveAttribute("aria-current", "step", { timeout: 15_000 });
    const panel = page.locator('[data-station="3"]');
    await expect(panel).toHaveAttribute("data-active", "true", { timeout: 15_000 });
    await expect(panel.getByRole("heading", { name: "Cauri" })).toBeVisible();
    if (!isMobile) await expect(page.locator('[data-station="0"]')).toHaveAttribute("data-active", "false");
  });

  test("focusing the contact form travels to the bottom", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard scenario");
    test.slow();
    await askForImmersive(page);
    await page.goto("/");
    await expect(page.locator("canvas")).toHaveCount(1, { timeout: 30_000 });
    await page.getByLabel("Ton nom").focus();
    await expect(page.locator('[data-station="5"]')).toHaveAttribute("data-active", "true", { timeout: 15_000 });
  });

  test("the fast version is its own page, so Back returns to the 3D", async ({ page }) => {
    test.slow();
    await askForImmersive(page);
    await page.goto("/");
    await expect(page.locator("html.journey-3d")).toHaveCount(1);
    await page.getByRole("navigation", { name: "Couches du site" }).getByRole("link", { name: "Version rapide" }).click();
    await expect(page).toHaveURL(/\/rapide$/);
    await expect(page.locator("html.journey-3d")).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html.journey-3d")).toHaveCount(1);
  });

  test("the fast version links back to the 3D", async ({ page }) => {
    await page.goto("/rapide");
    await page.getByRole("link", { name: "Version immersive" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html.journey-3d")).toHaveCount(1);
  });

  test("Back from a case study resumes at the projects stop", async ({ page, isMobile }) => {
    test.skip(isMobile, "same logic on mobile");
    test.slow();
    await askForImmersive(page);
    await page.goto("/#projets");
    await expect(page.locator('[data-station="1"]')).toHaveAttribute("data-active", "true", { timeout: 15_000 });
    await page.locator('[data-station="1"]').getByRole("link", { name: "Lire l'étude de cas : Immobile" }).click();
    await expect(page).toHaveURL(/\/projets\/immobile$/);
    await page.goBack();
    await expect(page.locator('[data-station="1"]')).toHaveAttribute("data-active", "true", { timeout: 15_000 });
  });
});
