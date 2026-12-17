import { expect, test } from "@playwright/test";

test.describe("fast version", () => {
  for (const path of ["/", "/rapide"]) {
    test(`${path} shows who, where and the three actions on the first screen`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1, name: "Daril ARALE" })).toBeInViewport();
      const main = page.getByRole("main");
      await expect(main.getByText("Développeur fullstack")).toBeInViewport();
      await expect(main.getByText(/Cotonou/)).toBeInViewport();
      await expect(main.getByRole("link", { name: /Voir les projets/ })).toBeInViewport();
      await expect(main.getByRole("link", { name: /Télécharger mon CV/ })).toBeInViewport();
      await expect(main.getByRole("link", { name: /Me contacter/ })).toBeInViewport();
    });
  }

  test("header gives direct access to projects, CV, GitHub and contact", async ({ page }) => {
    await page.goto("/rapide");
    const nav = page.getByRole("navigation", { name: "Navigation principale" });
    await expect(nav.getByRole("link", { name: "Projets" })).toBeVisible();
    await expect(nav.getByRole("link", { name: /CV/ })).toHaveAttribute("href", "/Daril-Arale-CV.pdf");
    await expect(nav.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/ri389");
    await nav.getByRole("link", { name: "Contact" }).click();
    await expect(page.getByRole("heading", { name: "Parlons." })).toBeInViewport();
  });

  test("lists every project with its status", async ({ page }) => {
    await page.goto("/rapide");
    const projects = page.locator("#projets");
    for (const name of ["Scan Reader", "Immobile", "Passerelle Mobile Money", "Cauri", "Vigie"]) {
      await expect(projects.getByRole("heading", { name })).toBeVisible();
    }
    await expect(projects.getByText("en ligne", { exact: true })).toBeVisible();
  });

  test("CV file is served", async ({ request }) => {
    const res = await request.get("/Daril-Arale-CV.pdf");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("pdf");
  });

  test("skip link moves focus to the main content", async ({ page, isMobile }) => {
    test.skip(isMobile, "keyboard navigation is a desktop scenario");
    await page.goto("/rapide");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Aller au contenu" });
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contenu$/);
  });
});
