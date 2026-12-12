import { expect, test } from "@playwright/test";

test.describe("contact form", () => {
  test("shows clear inline errors and focuses the first invalid field", async ({ page }) => {
    await page.goto("/rapide#contact");
    await page.getByRole("button", { name: /Envoyer le message/ }).click();
    await expect(page.getByText("Indique ton nom.")).toBeVisible();
    await expect(page.getByLabel("Ton nom")).toBeFocused();
    await expect(page.getByLabel("Ton nom")).toHaveAttribute("aria-invalid", "true");
  });

  test("sends to the API and reports the outcome", async ({ page }) => {
    await page.route("/api/contact", (route) => route.fulfill({ status: 200, json: { ok: true } }));
    await page.goto("/rapide#contact");
    await page.getByLabel("Ton nom").fill("Awa Diallo");
    await page.getByLabel("Ton email").fill("awa@example.com");
    await page.getByLabel("Ton message").fill("Bonjour, parlons d'une mission.");
    await page.getByRole("button", { name: /Envoyer le message/ }).click();
    await expect(page.getByRole("status")).toContainText("ton message est bien parti");
  });

  test("API validates on the server too", async ({ request }) => {
    const res = await request.post("/api/contact", { data: { name: "", email: "x", message: "" } });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expect(body.fields.email).toBe("Indique un email valide.");
  });
});

test("health endpoint answers for Vigie", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.status()).toBe(200);
  expect(res.headers()["cache-control"]).toContain("no-store");
  expect((await res.json()).status).toBe("ok");
});
