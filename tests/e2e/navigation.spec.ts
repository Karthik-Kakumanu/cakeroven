import { expect, test } from "@playwright/test";

test.describe("Cake Roven client navigation protection", () => {
  test("primary internal navigation stays in the SPA", async ({ page }) => {
    const documentRequests: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "document") documentRequests.push(request.url());
    });

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const initialDocumentRequests = documentRequests.length;
    const menuLink = page.getByRole("link", { name: /Explore Our Menu/i }).first();
    await expect(menuLink).toBeVisible();
    await menuLink.click();
    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.locator("[data-menu-page]")).toBeVisible();
    expect(documentRequests.length, "internal navigation should not request a new document").toBe(initialDocumentRequests);

    await page.goBack({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("link", { name: /Explore Our Menu/i }).first()).toBeVisible();
  });
});
