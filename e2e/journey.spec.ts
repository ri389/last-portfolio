import { expect, test } from "@playwright/test";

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
    await page.goto("/");
    await expect(page.locator("canvas")).toHaveCount(1, { timeout: 30_000 });
    await page.getByLabel("Ton nom").focus();
    await expect(page.locator('[data-station="5"]')).toHaveAttribute("data-active", "true", { timeout: 15_000 });
  });

  test("switching to the fast version is remembered", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Couches du site" }).getByRole("button", { name: "Version rapide" }).click();
    await expect(page.locator("html.journey-3d")).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole("button", { name: "Version immersive" })).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(0);
  });
});
