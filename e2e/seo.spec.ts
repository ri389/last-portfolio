import { expect, test } from "@playwright/test";

test.describe("SEO and sharing", () => {
  test.skip(({ isMobile }) => isMobile, "metadata does not depend on the device");

  test("home has metadata, an OG image and a schema.org Person", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Daril ARALE — Développeur fullstack");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Cotonou/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(ld["@type"]).toBe("Person");
    expect(ld.name).toBe("Daril ARALE");
    expect(ld.sameAs).toContain("https://github.com/ri389");
  });

  test("case studies have their own title and OG image", async ({ page, request }) => {
    await page.goto("/projets/vigie");
    await expect(page).toHaveTitle(/Vigie — étude de cas/);
    const og = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(og).toContain("/projets/vigie/opengraph-image");
    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toBe("image/png");
  });

  test("robots.txt and sitemap.xml are served", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/projets/cauri");
    expect(sitemap).toContain("/rapide");
  });
});
