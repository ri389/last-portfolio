import { expect, test } from "@playwright/test";

const SECTIONS = ["Le problème", "Mon rôle", "Stack", "Architecture", "Choix techniques", "Résultat", "Captures", "Liens"];

test("opens a case study from its project card and shows the fixed structure", async ({ page }) => {
  await page.goto("/rapide");
  await page.getByRole("link", { name: /Lire l'étude de cas : Cauri/ }).click();
  await expect(page).toHaveURL(/\/projets\/cauri$/);
  await expect(page.getByRole("heading", { level: 1, name: "Cauri" })).toBeVisible();
  await expect(page.getByRole("main").getByText("en cours", { exact: true })).toBeVisible();
  const headings = await page.getByRole("article").getByRole("heading", { level: 2 }).allTextContents();
  expect(headings).toEqual(SECTIONS);
  await expect(page).toHaveTitle(/Cauri/);
});

test("unknown project returns 404", async ({ page }) => {
  // Checked on a fresh server too: the first visit must not be a "soft 404" (200).
  const res = await page.goto("/projets/nexiste-pas");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Cette page n'existe pas" })).toBeVisible();
});

test("unknown routes use the same not-found page", async ({ page }) => {
  const res = await page.goto("/nulle-part");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Revenir à l'accueil" })).toBeVisible();
});
