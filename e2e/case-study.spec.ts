import { expect, test } from "@playwright/test";

const SECTIONS = ["Le problème", "Mon rôle", "Stack", "Architecture", "Choix techniques", "Résultat", "Captures", "Liens"];

test("opens a case study from its project card and shows the fixed structure", async ({ page }) => {
  await page.goto("/rapide");
  await page.getByRole("link", { name: /Lire l'étude de cas : Cauri/ }).click();
  await expect(page).toHaveURL(/\/projets\/cauri$/);
  await expect(page.getByRole("heading", { level: 1, name: "Cauri" })).toBeVisible();
  await expect(page.getByRole("main").getByText("en cours")).toBeVisible();
  const headings = await page.getByRole("article").getByRole("heading", { level: 2 }).allTextContents();
  expect(headings).toEqual(SECTIONS);
  await expect(page).toHaveTitle(/Cauri/);
});

test("unknown project returns 404", async ({ page }) => {
  const res = await page.goto("/projets/nexiste-pas");
  expect(res?.status()).toBe(404);
});
