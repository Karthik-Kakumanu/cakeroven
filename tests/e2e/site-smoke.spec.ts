import { expect, test } from "@playwright/test";

const routes = ["/", "/menu", "/cakes", "/cart", "/our-story", "/reviews", "/rewards"];

test.describe("Cake Roven site smoke", () => {
  test("all public routes render without page errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const route of routes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("body")).toBeVisible();
      expect(errors, `${route} page errors`).toEqual([]);
    }
  });

  test("menu filters and cart action respond", async ({ page }) => {
    await page.goto("/menu", { waitUntil: "domcontentloaded" });
    await expect(page.locator("[data-menu-page]")).toBeVisible();
    await expect(page.getByText("Accepting orders", { exact: true })).toHaveCount(0);
    await expect(page.getByText(/Approx\. 25 min preparation/i)).toHaveCount(0);
    await page.getByRole("button", { name: /Pizzas/i }).first().click();
    await expect(page.locator("[data-food-card]").first()).toBeVisible();
    const addButton = page.locator('[data-food-card] button[aria-label^="Add "]').first();
    if (await addButton.count()) {
      await addButton.scrollIntoViewIfNeeded();
      await addButton.click({ force: true });
      await expect(page.getByRole("button", { name: /shopping bag/i })).toBeVisible();
    }
  });

  test("responsive layout has no horizontal overflow", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
  });

  test("menu product images resolve successfully", async ({ page }) => {
    const failedImages: string[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "image" && response.status() >= 400) failedImages.push(`${response.status()} ${response.url()}`);
    });
    // Do not wait for global network idle: deferred media and image optimization
    // requests are intentionally allowed to continue while the menu is usable.
    await page.goto("/menu", { waitUntil: "domcontentloaded" });
    await page.locator('[data-food-card] img').first().waitFor({ state: "visible" });
    const unloaded = await page.locator('[data-food-card] img').evaluateAll((images) => images.slice(0, 4).filter((image) => !(image as HTMLImageElement).complete || (image as HTMLImageElement).naturalWidth === 0).length);
    expect(failedImages).toEqual([]);
    expect(unloaded).toBe(0);
  });

  test("cakes page renders videos and cake artwork", async ({ page }) => {
    await page.goto("/cakes", { waitUntil: "domcontentloaded" });
    await expect(page.locator("main video").first()).toBeVisible();
    await expect(page.locator("main img:visible").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Find a Cake for Your Celebration" }).first()).toBeVisible();
  });

  test("homepage review wall stays structured at every viewport", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const wall = page.locator("[data-review-wall]");
    await expect(wall).toBeVisible();
    await expect(wall.locator("article")).not.toHaveCount(0);
    await expect(wall.locator("a").filter({ hasText: "Read all selected reviews" })).toBeVisible();
    await expect(wall.locator("div.grid")).toHaveCSS("display", "grid");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
  });

});
